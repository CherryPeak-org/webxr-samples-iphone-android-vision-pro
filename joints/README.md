# See your joints

Hold up one hand or both. The page draws the 25 joints it gets for each hand.

[Try it](https://ar.cherrypeak.eu/samples/joints) in XR Browser. The code is in [sample.js](sample.js).

```js
for (const { hand } of session.inputSources) {
  if (!hand) continue;
  for (const [name, joint] of hand) {
    const pose = frame.getJointPose(joint, space);
    if (pose) draw(name, pose.transform.matrix, pose.radius);
  }
}
```

## Good to know

- Ask for `hand-tracking`. Without it `inputSource.hand` is empty.
- A joint pose can be null while the camera can't see it. Skip it for that frame.
- To read all joints at once, use `frame.fillPoses` and `frame.fillJointRadii`.
- The names, such as `index-finger-tip`, come from [WebXR Hand Input](https://www.w3.org/TR/webxr-hand-input-1/).

To open your own copy with the right settings, add `hands=hands` to the [link](https://ar.cherrypeak.eu/docs#links).

[More in the docs](https://ar.cherrypeak.eu/docs#hands)
