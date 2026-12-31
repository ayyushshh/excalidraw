import { useRef, useLayoutEffect, useCallback } from "react";
import type Konva from "konva";
import type { Shape, SetShapes } from "../types";
import { transformShape, type NodeTransform } from "../utils/geometry";

export function useShapeTransform(
    shapes: Shape[],
    setShapes: SetShapes,
    ids: string[],
    editingId?: string
) {
    const transformerRef = useRef<Konva.Transformer>(null);
    const nodeRefs = useRef(new Map<string, Konva.Node>());

    const sync = useCallback(() => {
        const transformer = transformerRef.current;
        if (!transformer) return;
        const nodes: Konva.Node[] = [];
        for (const id of ids) {
            const node = nodeRefs.current.get(id);
            if (node) nodes.push(node);
        }
        transformer.nodes(nodes);
        transformer.getLayer()?.batchDraw();
    }, [ids]);

    useLayoutEffect(sync, [sync, shapes, editingId]);

    const registerNode = useCallback(
        (id: string, node: Konva.Node | null) => {
            if (!node) {
                nodeRefs.current.delete(id);
                return;
            }
            nodeRefs.current.set(id, node);
            // Images can finish loading after the selection has been attached.
            if (ids.includes(id)) sync();
        },
        [ids, sync]
    );

    const commit = useCallback(
        (nodes: Konva.Node[]) => {
            // Snapshot before resetting scales. React updaters never read mutable nodes.
            const transforms = new Map<string, NodeTransform>();
            for (const node of nodes) {
                transforms.set(node.id(), {
                    x: node.x(),
                    y: node.y(),
                    scaleX: node.scaleX(),
                    scaleY: node.scaleY(),
                });
                node.scale({ x: 1, y: 1 });
            }
            setShapes((current) =>
                current.map((shape) => {
                    const transform = transforms.get(shape.id);
                    return transform ? transformShape(shape, transform) : shape;
                })
            );
        },
        [setShapes]
    );

    const handleDragEnd = useCallback(
        (node: Konva.Node) => {
            const attached = transformerRef.current?.nodes() ?? [];
            // Konva moves every attached node and fires dragend on each. Commit once.
            if (!attached.includes(node)) commit([node]);
            else if (node === attached[0]) commit(attached);
        },
        [commit]
    );

    function handleTransformEnd() {
        const nodes = transformerRef.current?.nodes();
        if (nodes?.length) commit(nodes);
    }

    return {
        transformerRef,
        nodeRefs,
        registerNode,
        handleDragEnd,
        handleTransformEnd,
    };
}
