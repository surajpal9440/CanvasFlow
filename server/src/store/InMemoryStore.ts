import { Circle, Cursor, Line, Rectangle, Store, Stroke, Arrow, Diamond, Text, ImageStore, Undo } from "./Store";

interface Canvas {
    canvasId: string;
    stroke?: Stroke[];
    line?: Line[];
    rectangle?: Rectangle[];
    circle?: Circle[];
    arrow?: Arrow[];
    diamond?: Diamond[];
    text?: Text[];
    image?: ImageStore[];
    undo?: Undo[];
    cursor?: Cursor[];
}

export class InMemoryStore implements Store {
    private canvas: Map<string, Canvas>;

    constructor() {
        this.canvas = new Map<string, Canvas>();
    }

    initCanvas(canvasId: string) {
        this.canvas.set(canvasId, {
            canvasId,
            stroke: [],
            line: [],
            rectangle: [],
            circle: [],
            arrow: [],
            diamond: [],
            text: [],
            image: [],
            undo: [],
            cursor: []
        })
    }

    addStroke(canvasId: string, userId: string, prevX: number, prevY: number, x: number, y: number, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }

        const canvas = this.canvas.get(canvasId);

        if(!canvas?.stroke) {
            return;
        }

        canvas?.stroke.push({
            id: `${userId}-${Date.now()}`,
            userId,
            name,
            prevX,
            prevY,
            x,
            y
        })
    }

    getStrokes(canvasId: string) {
        const canvas = this.canvas.get(canvasId);

        if(!canvas) {
            return [];
        }

        return canvas.stroke;
    }

    removeStroke(canvasId: string, userId: string, x: number, y: number) {
        if(!this.canvas.get(canvasId)) {
            return;
        }

        const strokes = this.canvas.get(canvasId)?.stroke;

        const filteredStrokes = strokes?.filter((stroke) => (!(stroke.x == x) ||  !(stroke.y == y)));

        this.canvas.set(canvasId, {            
            canvasId,
            stroke: filteredStrokes || []
        })
    }

    addLine(canvasId: string, userId: string, id: string, startX: number, startY: number, endX: number, endY: number, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }

        const canvas = this.canvas.get(canvasId);

        canvas?.line?.push({
            id,
            canvasId,
            userId,
            startX,
            startY,
            endX,
            endY,
            name
        })
    }

    addRectangle(canvasId: string, userId: string, id: string, x: number, y: number, width: number, height: number, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }

        const canvas = this.canvas.get(canvasId);

        canvas?.rectangle?.push({
            id,
            canvasId,
            userId,
            x,
            y,
            width,
            height,
            name
        })
    }

    addCircle(canvasId: string, userId: string, id: string, x: number, y: number, radius: number, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }

        const canvas = this.canvas.get(canvasId);

        canvas?.circle?.push({
            id,
            canvasId,
            userId,
            x,
            y,
            radius,
            name
        })
    }

    addArrow(canvasId: string, userId: string, id: string, startX: number, startY: number, endX: number, endY: number, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }
        const canvas = this.canvas.get(canvasId);
        canvas?.arrow?.push({
            id,
            canvasId,
            userId,
            startX,
            startY,
            endX,
            endY,
            name
        })
    }

    addDiamond(canvasId: string, userId: string, id: string, x: number, y: number, width: number, height: number, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }
        const canvas = this.canvas.get(canvasId);
        canvas?.diamond?.push({
            id,
            canvasId,
            userId,
            x,
            y,
            width,
            height,
            name
        })
    }

    addText(canvasId: string, userId: string, id: string, x: number, y: number, text: string, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }
        const canvas = this.canvas.get(canvasId);
        canvas?.text?.push({
            id,
            canvasId,
            userId,
            x,
            y,
            text,
            name
        })
    }

    addImage(canvasId: string, userId: string, id: string, x: number, y: number, imageDataStr: string, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }
        const canvas = this.canvas.get(canvasId);
        canvas?.image?.push({
            id,
            canvasId,
            userId,
            x,
            y,
            imageDataStr,
            name
        })
    }

    addUndo(canvasId: string, userId: string, imageDataStr?: string, shapesStr?: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }
        const canvas = this.canvas.get(canvasId);
        canvas?.undo?.push({
            id: `${userId}-${Date.now()}`,
            canvasId,
            userId,
            imageDataStr,
            shapesStr
        })
    }

    addCursor(canvasId: string, userId: string, x: number, y: number, name: string) {
        if(!this.canvas.get(canvasId)) {
            this.initCanvas(canvasId);
        }

        const canvas = this.canvas.get(canvasId);

        
        if(!canvas?.cursor?.find((cur) => cur.userId == userId)){
            canvas?.cursor?.push({
                id: `${userId}-${Date.now()}`,
                canvasId,
                userId,
                x,
                y,
                name
            })

            return canvas?.cursor || [];
        }

        const updatedCursors = canvas?.cursor?.map((cursor) => {
            if(cursor.userId == userId) {
                return {
                    ...cursor,
                    x: x,
                    y: y
                }
            }

            return cursor;
        })

        canvas.cursor = updatedCursors;

        return canvas?.cursor || [];
    }

    moveShape(canvasId: string, shapeId: string, dx: number, dy: number) {
        const canvas = this.canvas.get(canvasId);
        if (!canvas) return;

        // Try to find and move the shape in any shape array
        if (canvas.line) {
            const shape = canvas.line.find(s => s.id === shapeId);
            if (shape) {
                shape.startX += dx; shape.endX += dx;
                shape.startY += dy; shape.endY += dy;
                return;
            }
        }
        if (canvas.rectangle) {
            const shape = canvas.rectangle.find(s => s.id === shapeId);
            if (shape) { shape.x += dx; shape.y += dy; return; }
        }
        if (canvas.circle) {
            const shape = canvas.circle.find(s => s.id === shapeId);
            if (shape) { shape.x += dx; shape.y += dy; return; }
        }
        if (canvas.arrow) {
            const shape = canvas.arrow.find(s => s.id === shapeId);
            if (shape) {
                shape.startX += dx; shape.endX += dx;
                shape.startY += dy; shape.endY += dy;
                return;
            }
        }
        if (canvas.diamond) {
            const shape = canvas.diamond.find(s => s.id === shapeId);
            if (shape) { shape.x += dx; shape.y += dy; return; }
        }
        if (canvas.text) {
            const shape = canvas.text.find(s => s.id === shapeId);
            if (shape) { shape.x += dx; shape.y += dy; return; }
        }
        if (canvas.image) {
            const shape = canvas.image.find(s => s.id === shapeId);
            if (shape) { shape.x += dx; shape.y += dy; return; }
        }
    }
}