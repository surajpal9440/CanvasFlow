
export interface Stroke {
    id: string;
    userId: string;
    name: string;
    prevX: number;
    prevY: number;
    x: number;
    y: number;
}

export interface Line {
    id: string;
    canvasId: string;
    userId: string;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    name: string;
}

export interface Rectangle {
    id: string;
    canvasId: string;
    userId: string;
    x: number;
    y: number;
    width: number;
    height: number;
    name: string
}

export interface Circle {
    id: string;
    canvasId: string;
    userId: string;
    x: number;
    y: number;
    radius: number;
    name: string;
}

export interface Arrow {
    id: string;
    canvasId: string;
    userId: string;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    name: string;
}

export interface Diamond {
    id: string;
    canvasId: string;
    userId: string;
    x: number;
    y: number;
    width: number;
    height: number;
    name: string;
}

export interface Text {
    id: string;
    canvasId: string;
    userId: string;
    x: number;
    y: number;
    text: string;
    name: string;
}

export interface ImageStore {
    id: string;
    canvasId: string;
    userId: string;
    x: number;
    y: number;
    imageDataStr: string;
    name: string;
}

export interface Undo {
    id: string;
    canvasId: string;
    userId: string;
    imageDataStr?: string;
    shapesStr?: string;
}

export interface Cursor {
    id: string;
    canvasId: string;
    userId: string;
    x: number;
    y: number;
    name: string;
}

export abstract class Store {
    constructor() {

    }

    initCanvas(canvasId: string) {

    }

    addStroke(canvasId: string, userId: string, prevX: number, prevY: number, x: number, y: number, name: string) {

    }

    getStrokes(canvasId: string) {
        
    }
}