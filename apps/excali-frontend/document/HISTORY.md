# Undo, redo, copy, paste and duplicate

[Study index](README.md) · [Reducer walkthrough](lines/10-history.md) · [Action walkthrough](lines/13-useCanvasActions.md)

## Try the controls

Draw a rectangle and an arrow. Drag a selection around both. Use the lower-right controls or these shortcuts. On a Mac use Command in place of Ctrl.

| Action | Keys | What to observe |
| --- | --- | --- |
| Copy | Ctrl+C | Paste becomes available. The drawing stays unchanged. |
| Paste | Ctrl+V | Two fresh shapes appear together, selected and offset. |
| Duplicate | Ctrl+D | Another selected pair appears. The earlier clipboard is still available. |
| Undo | Ctrl+Z | Both duplicates disappear together. |
| Redo | Ctrl+Shift+Z or Ctrl+Y | Both duplicates return with the same IDs and geometry. |
| Delete | Delete or Backspace | Only the selected shapes disappear. Undo restores them. |
| Clear selection | Escape | Selection changes without adding an undo step. |

The shape clipboard belongs to this mounted editor. It does not read or overwrite the operating system clipboard. Text editing and editable controls retain their own shortcuts. Refreshing the page restores the [saved room](ROOMS-AND-ARROWS.md) as the initial scene and clears the clipboard and undo history.

## Trace one paste through the code

1. [useKeyboardShortcuts](lines/14-useKeyboardShortcuts.md) sees a keydown outside editable UI. It converts the key to lowercase and asks the action object for paste. [EditControls](lines/15-EditControls.md) calls that same action when you press its button.
2. [useCanvasActions](lines/13-useCanvasActions.md) reads the last copied objects. Copying selected objects in their original array order preserves stacking even if you selected them in reverse.
3. [cloneShapes](lines/12-clipboard.md) gets a new ID for each object before React runs the state updater. The shared translation keeps distances within the group fixed. A copied pencil also gets a separate points array.
4. The [page](lines/04-page.md) interrupts any unfinished gesture and activates Pointer. The insertion appends every copy in one array update, then selects just the new IDs.
5. [useHistory](lines/11-useHistory.md) dispatches an edit. [historyReducer](lines/10-history.md) evaluates the updater against the current scene, keeps the old scene in past, and clears future.
6. [DrawingCanvas](lines/06-DrawingCanvas.md) renders the new array. [ShapeNode](lines/09-ShapeNode.md) registers the copies under their new IDs. [useShapeTransform](lines/17-useShapeTransform.md) attaches the shared Transformer to those nodes.

### Calculate the offset

At 200% zoom, 20 screen pixels equal 10 world units. A first paste moves a rectangle from (30, 40) to (40, 50). An arrow from (5, 10) to (35, 20) moves to (15, 20) and (45, 30). The arrow still spans (30, 10). A pencil shifts only its origin. Its local path stays identical.

Paste uses successive offsets from the copied positions. Duplicate always moves one step from the current selection. Because placement is relative to the source, panning far away before pasting can put copies outside the current view. Rough strokes keep their style but a new ID may produce a different hand-drawn wiggle.

## Work through the reducer on paper

A stands for a rectangle and B for a line. Each bracketed item is a whole ordered drawing. Read the rightmost item in a stack first. The empty scene [] is a real drawing.

| Event | Past | Present | Future |
| --- | --- | --- | --- |
| Open | — | [] | — |
| Draw A | [] | [A] | — |
| Draw B | [], [A] | [A,B] | — |
| Undo | [] | [A] | [A,B] |
| Undo again | — | [] | [A,B], [A] |
| Redo | [] | [A] | [A,B] |
| Duplicate A | [], [A] | [A,A2] | — |

The last edit creates a new branch. Redo has no next scene. A click, a copy or an unchanged update would have preserved the redo branch. Undo and redo clear the current selection and activate Pointer so handles cannot stay attached to a removed node.

## Why one swipe needs one history entry

A pencil draft is separate from committed shapes. Only release commits it. A group transform also commits once at the end. Erasing, endpoint dragging and slider movement update committed objects continuously for immediate visual feedback.

The outer page captures a pointer press and creates a unique symbol. Every edit during that gesture carries the same symbol. The first effective change saves the old drawing. Later frames replace only present. Mouse or touch release, cancellation or window blur ends the gesture. A keyboard edit with a null token starts its own step.

The reducer retains up to 100 previous scenes. Arrays reuse unchanged object references. If you add a new editing feature, always replace changed objects and arrays. Mutating an old object would also change earlier history and copied objects. Large removed images can remain in memory while an older scene or the clipboard references them.

## Exercises

- Copy two shapes, recolor them, delete them and paste. Predict the pasted colors before trying it.
- Undo a deletion, pan and zoom, then redo. The view stays where you moved it because the timeline stores shapes only.
- Drag an arrow end across its start and undo. Check that both the endpoint and orientation return.
- Read [history.test.mjs](../draw/utils/history.test.mjs). Change the example offset on paper and predict all four arrow coordinates. Compare your answer with the clone helper.
