# draw/hooks/useShapeTransform.ts

[Study index](../README.md) · [Previous](16-useSelection.md) · [Next](18-SelectionOverlay.md) · [Open source](../../draw/hooks/useShapeTransform.ts)

### Lines 1–11

Take the page state and selected IDs as inputs. Konva nodes remain outside the shape data.

~~~text
  1 | import { useRef, useLayoutEffect, useCallback } from "react";
  2 | import type Konva from "konva";
  3 | import type { Shape, SetShapes } from "../types";
  4 | import { transformShape, type NodeTransform } from "../utils/geometry";
  5 |
  6 | export function useShapeTransform(
  7 |     shapes: Shape[],
  8 |     setShapes: SetShapes,
  9 |     ids: string[],
 10 |     editingId?: string
 11 | ) {
~~~

### Lines 12–14

Keep the Transformer and an ID-to-node registry in refs. Neither belongs in a saved snapshot.

~~~text
 12 |     const transformerRef = useRef<Konva.Transformer>(null);
 13 |     const nodeRefs = useRef(new Map<string, Konva.Node>());
 14 |
~~~

### Lines 15–26

Collect mounted nodes in selection order. Attach the whole list and request a batched redraw.

~~~text
 15 |     const sync = useCallback(() => {
 16 |         const transformer = transformerRef.current;
 17 |         if (!transformer) return;
 18 |         const nodes: Konva.Node[] = [];
 19 |         for (const id of ids) {
 20 |             const node = nodeRefs.current.get(id);
 21 |             if (node) nodes.push(node);
 22 |         }
 23 |         transformer.nodes(nodes);
 24 |         transformer.getLayer()?.batchDraw();
 25 |     }, [ids]);
 26 |
~~~

### Lines 27–28

Synchronize before paint after shape, selection or text editing changes.

~~~text
 27 |     useLayoutEffect(sync, [sync, shapes, editingId]);
 28 |
~~~

### Lines 29–41

A null ref removes a node. When a delayed image mounts, check whether it should already be selected.

~~~text
 29 |     const registerNode = useCallback(
 30 |         (id: string, node: Konva.Node | null) => {
 31 |             if (!node) {
 32 |                 nodeRefs.current.delete(id);
 33 |                 return;
 34 |             }
 35 |             nodeRefs.current.set(id, node);
 36 |             // Images can finish loading after the selection has been attached.
 37 |             if (ids.includes(id)) sync();
 38 |         },
 39 |         [ids, sync]
 40 |     );
 41 |
~~~

### Lines 42–46

Commit captures numbers before changing live nodes. Do not store mutable Konva references in the reducer.

~~~text
 42 |     const commit = useCallback(
 43 |         (nodes: Konva.Node[]) => {
 44 |             // Snapshot before resetting scales. React updaters never read mutable nodes.
 45 |             const transforms = new Map<string, NodeTransform>();
 46 |             for (const node of nodes) {
~~~

### Lines 47–54

Copy position and scale for each node. Reset visual scale to one before applying resized geometry.

~~~text
 47 |                 transforms.set(node.id(), {
 48 |                     x: node.x(),
 49 |                     y: node.y(),
 50 |                     scaleX: node.scaleX(),
 51 |                     scaleY: node.scaleY(),
 52 |                 });
 53 |                 node.scale({ x: 1, y: 1 });
 54 |             }
~~~

### Lines 55–64

Map once across the scene. Use the captured transform for matching IDs and preserve all other objects.

~~~text
 55 |             setShapes((current) =>
 56 |                 current.map((shape) => {
 57 |                     const transform = transforms.get(shape.id);
 58 |                     return transform ? transformShape(shape, transform) : shape;
 59 |                 })
 60 |             );
 61 |         },
 62 |         [setShapes]
 63 |     );
 64 |
~~~

### Lines 65–74

Konva issues a drag end for each member. Only the first attached member commits the group. A lone segment commits directly.

~~~text
 65 |     const handleDragEnd = useCallback(
 66 |         (node: Konva.Node) => {
 67 |             const attached = transformerRef.current?.nodes() ?? [];
 68 |             // Konva moves every attached node and fires dragend on each. Commit once.
 69 |             if (!attached.includes(node)) commit([node]);
 70 |             else if (node === attached[0]) commit(attached);
 71 |         },
 72 |         [commit]
 73 |     );
 74 |
~~~

### Lines 75–87

Resize end commits all attached nodes. Expose the two refs and handlers needed by DrawingCanvas.

~~~text
 75 |     function handleTransformEnd() {
 76 |         const nodes = transformerRef.current?.nodes();
 77 |         if (nodes?.length) commit(nodes);
 78 |     }
 79 |
 80 |     return {
 81 |         transformerRef,
 82 |         nodeRefs,
 83 |         registerNode,
 84 |         handleDragEnd,
 85 |         handleTransformEnd,
 86 |     };
 87 | }
~~~

[Study index](../README.md) · [Previous](16-useSelection.md) · [Next](18-SelectionOverlay.md)
