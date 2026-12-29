// Draws boxes and lines with plain WebGL, so that the samples can show WebXR and nothing else.
// In a real project use the library you like, such as three.js. The WebXR calls stay the same.
const VERTEX = `
attribute vec3 position;
attribute float shade;
uniform mat4 projection, view, model;
varying float light;
void main() {
  light = shade;
  gl_Position = projection * view * model * vec4(position, 1.0);
}`;
const FRAGMENT = `
precision mediump float;
uniform vec3 color;
uniform float alpha;
varying float light;
void main() { gl_FragColor = vec4(color * light, alpha); }`;

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);

/** A matrix that moves things to a point, in the column order that WebXR and WebGL use. */
export const at = ([x, y, z]) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
/** The point a WebXR transform is at. */
export const pointOf = ({ position: { x, y, z } }) => [x, y, z];

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => v.map((value) => value / Math.hypot(...v));
const scaled = (matrix, [x, y, z]) => matrix.map((value, i) => i < 4 ? value * x : i < 8 ? value * y : i < 12 ? value * z : value);

export class Brush {
  constructor(gl) {
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "position");
    gl.bindAttribLocation(program, 1, "shade");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("The shaders failed to link");
    this.program = program;
    this.uniforms = Object.fromEntries(["projection", "view", "model", "color", "alpha"].map((name) => [name, gl.getUniformLocation(program, name)]));
    this.cube = this.#fill(gl.ARRAY_BUFFER, cube());
  }

  /** Call once per eye, before drawing. */
  look(view) {
    const { gl, uniforms } = this;
    gl.useProgram(this.program);
    gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(uniforms.alpha, 1);
    gl.uniformMatrix4fv(uniforms.projection, false, view.projectionMatrix);
    gl.uniformMatrix4fv(uniforms.view, false, view.transform.inverse.matrix);
  }

  /** A box around the origin of `matrix`, with its sides in metres. */
  box(matrix, sides, color) {
    const { gl } = this;
    this.#use(this.cube, 16, scaled(matrix, sides), color);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
    gl.drawArrays(gl.TRIANGLES, 0, 36);
  }

  /** A thin box from one point to another. */
  bar(from, to, thickness, color) {
    const along = to.map((value, i) => value - from[i]);
    const length = Math.hypot(...along);
    if (!length) return;
    const z = along.map((value) => value / length);
    const x = unit(cross(Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], z));
    const middle = from.map((value, i) => (value + to[i]) / 2);
    this.box(new Float32Array([...x, 0, ...cross(z, x), 0, ...z, 0, ...middle, 1]), [thickness, thickness, length], color);
  }

  /** Lines between pairs of corners (x, y, z, x, y, z …), or between pairs of `order` when there is one. */
  makeLines(corners, order) {
    const { gl } = this;
    if (order) gl.getExtension("OES_element_index_uint");
    return { corners: this.#fill(gl.ARRAY_BUFFER, corners), order: order && this.#fill(gl.ELEMENT_ARRAY_BUFFER, order), count: order?.length ?? corners.length / 3 };
  }

  lines({ corners, order, count }, matrix, color) {
    const { gl } = this;
    this.#use(corners, 12, matrix, color);
    gl.disableVertexAttribArray(1);
    gl.vertexAttrib1f(1, 1);
    if (!order) return gl.drawArrays(gl.LINES, 0, count);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.drawElements(gl.LINES, count, gl.UNSIGNED_INT, 0);
  }

  remove({ corners, order }) {
    this.gl.deleteBuffer(corners);
    if (order) this.gl.deleteBuffer(order);
  }

  /** What `draw` draws can't be seen, but hides what is drawn later behind it. */
  unseen(draw) {
    this.gl.colorMask(false, false, false, false);
    draw();
    this.gl.colorMask(true, true, true, true);
  }

  /** Shows only what is hidden so far, faintly. Draw the same again after this, for the parts in the open. */
  through(draw, alpha = 0.5) {
    const { gl, uniforms } = this;
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.CULL_FACE); // Without its far sides a box never hides itself.
    gl.depthFunc(gl.GREATER);
    gl.depthMask(false);
    gl.uniform1f(uniforms.alpha, alpha);
    draw();
    gl.uniform1f(uniforms.alpha, 1);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
  }

  /** What is drawn after this covers everything before it. */
  onTop() { this.gl.clear(this.gl.DEPTH_BUFFER_BIT); }

  #use(buffer, stride, matrix, color) {
    const { gl, uniforms } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.uniformMatrix4fv(uniforms.model, false, matrix);
    gl.uniform3fv(uniforms.color, rgb(color));
  }

  #fill(kind, data) {
    const { gl } = this;
    const buffer = gl.createBuffer();
    gl.bindBuffer(kind, buffer);
    gl.bufferData(kind, data, gl.STATIC_DRAW);
    return buffer;
  }
}

/** 36 corners as x, y, z and the light on their side. */
function cube() {
  const out = [];
  const lights = [[0.75, 0.75], [0.6, 1], [0.85, 0.85]]; // left and right, bottom and top, back and front
  for (const axis of [0, 1, 2]) for (const side of [0, 1]) {
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const corner = [0, 0, 0];
      corner[axis] = side - 0.5;
      corner[(axis + 1) % 3] = (side ? u : v) - 0.5; // Seen from outside, every side runs counterclockwise.
      corner[(axis + 2) % 3] = (side ? v : u) - 0.5;
      out.push(...corner, lights[axis][side]);
    }
  }
  return new Float32Array(out);
}
