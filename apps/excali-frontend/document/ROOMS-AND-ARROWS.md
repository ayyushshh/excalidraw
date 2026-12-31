# Room autosave and curved arrows

[Study index](README.md) · [Storage format](lines/33-roomStorage.md) · [Save lifecycle](lines/34-useRoomDrawing.md) · [Test cases](../draw/utils/roomsAndArrows.test.mjs)

## Follow a drawing across a refresh

1. Open `/canvas/study`. The [page](lines/04-page.md) reads the URL parameter and keys RoomEditor by that ID. Changing rooms creates a fresh editor. This resets its selection, clipboard, undo stacks and input refs.
2. The lazy initializer in useRoomDrawing reads `excali:drawing:v1:study` from localStorage. A missing key produces an empty array. A valid array becomes the initial present in [useHistory](lines/11-useHistory.md). Undo begins disabled. The initial render does not write over the stored drawing.
3. Draw a shape. The existing completion callback sends it through the reducer. The save hook observes the new array. All other edits, including deleting the last shape, undoing, redoing and changing layer order, take the same path.
4. The hook keeps the newest array in a ref and sets a 250 ms timer. A second edit cancels that timer and replaces the pending array. Returning to the saved snapshot cancels the pending write. Page hide and room unmount flush outstanding work before the normal delay expires.
5. Refresh. The editor reconstructs the objects from JSON in paint order. The Stage waits for fonts before measuring restored labels. Uploaded images reload from their embedded data URLs.

Only committed drawing data is saved. A temporary pencil preview, unsaved text, the camera, clipboard, history stacks, selection and active tool are session state. The theme has its own preference key. If you drew far from the origin, you may need to pan back to the drawing after reloading.

### Storage limits

Drawings live in this browser profile for the current origin, including its port. They are accessible to other users of that browser profile. Clearing site data removes them. Different devices and browser profiles do not synchronize. Two tabs editing the same room can overwrite each other. The last successful write wins.

A malformed save, duplicate ID or blocked read pauses autosave for that session and displays a warning. Keep the old data intact if investigating a load failure. A failed write leaves the previous save in place. A large image can exceed the browser quota. Remove it or free storage and make another edit before refreshing. An abrupt browser crash can lose pending changes.

## Bend an arrow

Draw an arrow, switch to Pointer if needed and click its body. Drag the lavender middle circle away from the shaft. The white endpoints remain fixed. Move the middle circle back within four screen pixels of the original midpoint to straighten the path. A line retains its two end handles. A group uses the shared Transformer.

### Work through one point

Suppose the start is (20, 80) and the end is (220, 80). Their average is (120, 80). Drag the handle to (120, 20). The saved bend is (0, −60), the difference between the handle and the straight midpoint.

The [geometry helper](lines/08-geometry.md) stores this displacement. The [outline helper](lines/29-outline.md) samples a quadratic in the arrow's local coordinates. For each fraction t from 0 to 1, the position in world coordinates is

~~~text
start + t × (end − start) + 4 × t × (1 − t) × bend
~~~

| t | Linear position | Bend weight | Result |
| --- | --- | --- | --- |
| 0 | (20, 80) | 0 | (20, 80) |
| 0.25 | (70, 80) | 0.75 | (70, 35) |
| 0.5 | (120, 80) | 1 | (120, 20) |
| 0.75 | (170, 80) | 0.75 | (170, 35) |
| 1 | (220, 80) | 0 | (220, 80) |

The table uses the architect setting. Rough styles add a small repeatable variation between these anchors. An even sample count puts a point exactly on the middle circle. [ShapeNode](lines/09-ShapeNode.md) gives Konva one path for rendering, bounds, hit testing and arrowhead direction. The saved arrow needs just the offset in addition to its existing fields.

[SelectionOverlay](lines/18-SelectionOverlay.md) handles the drag. Undo restores the entire gesture. Moving or duplicating the arrow translates both ends and leaves the relative bend unchanged. Moving an endpoint shifts the midpoint with it. Group resizing scales the horizontal and vertical offsets separately.

## Repeat the checks

From the frontend directory run `node --test draw/utils/roomsAndArrows.test.mjs` for the focused cases or `node --test draw/utils/*.test.mjs` for all utility tests. Storage tests use an in-memory substitute. Real navigation needs a browser check.

- In a fresh room, draw an arrow, bend it and undo once. Expect a straight arrow. Redo and refresh. Expect a curve with an empty undo stack.
- In a second room, draw a rectangle and refresh immediately. Reopen the first room. Expect only the arrow there.
- Select the curve by its visible arch. Snap it straight, undo, then erase across the arch. Refresh and confirm that the room stays empty.
