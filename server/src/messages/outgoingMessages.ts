export enum SupportedMessage {
    JOIN = 'JOIN',
    DRAW = 'DRAW',
    ERASE = 'ERASE',
    LINE = 'LINE',
    RECTANGLE = 'RECTANGLE',
    CIRCLE = "CIRCLE",
    CURSOR = 'CURSOR',
    LEAVE = 'LEAVE',
    ARROW = 'ARROW',
    DIAMOND = 'DIAMOND',
    TEXT = 'TEXT',
    IMAGE = 'IMAGE',
    UNDO = 'UNDO',
    MOVE_SHAPE = 'MOVE_SHAPE'
}

type MessagePayload = {
    canvasId: string;
    userId: string;
    name: string;
    prevX: number;
    prevY: number;
    x: number;
    y: number;
}

type UpdateMessageUpload = {
    canvasId: string;
    userId: string;
    x: number;
    y: number;
}

type LineMessagePayload = {
    canvasId: string,
    userId: string,
    id: string,
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    name: string
}

type RectangleMessagePayload = {
    canvasId: string;
    userId: string;
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    name: string;
}

type CircleMessagePayload = {
    canvasId: string;
    userId: string;
    id: string;
    x: number;
    y: number;
    radius: number;
    name: string;
} 

type CursorMessagePayload = {
    canvasId: string,
    userId: string,
    x: number,
    y: number,
    name: string,
}

type User = {
    userId: string,
    name: string
}

type JoinMessagePayload = {
    canvasId: string,
    userId: string,
    name: string,
    users: User[]
}

type LeaveMessagePayload = {
    canvasId: string,
    userId: string,
    name: string
}

type ArrowMessagePayload = {
    canvasId: string,
    userId: string,
    id: string,
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    name: string
}

type DiamondMessagePayload = {
    canvasId: string;
    userId: string;
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    name: string;
}

type TextMessagePayload = {
    canvasId: string;
    userId: string;
    id: string;
    x: number;
    y: number;
    text: string;
    name: string;
}

type ImageMessagePayload = {
    canvasId: string;
    userId: string;
    id: string;
    x: number;
    y: number;
    imageDataStr: string;
    name: string;
}

type UndoMessagePayload = {
    canvasId: string;
    userId: string;
    imageDataStr?: string;
    shapesStr?: string;
}

type MoveShapeMessagePayload = {
    canvasId: string;
    userId: string;
    shapeId: string;
    x: number;
    y: number;
    dx: number;
    dy: number;
    name: string;
}

export type OutgoingMessage = {
    type: SupportedMessage.DRAW,
    payload: MessagePayload
} | {
    type: SupportedMessage.JOIN,
    payload: JoinMessagePayload
} | {
    type: SupportedMessage.ERASE,
    payload: UpdateMessageUpload
} | {
    type: SupportedMessage.LINE,
    payload: LineMessagePayload    
} | {
    type: SupportedMessage.RECTANGLE,
    payload: RectangleMessagePayload
} | {
    type: SupportedMessage.CIRCLE,
    payload: CircleMessagePayload
} | {
    type: SupportedMessage.CURSOR,
    payload: CursorMessagePayload
} | {
    type: SupportedMessage.LEAVE,
    payload: LeaveMessagePayload
} | {
    type: SupportedMessage.ARROW,
    payload: ArrowMessagePayload
} | {
    type: SupportedMessage.DIAMOND,
    payload: DiamondMessagePayload
} | {
    type: SupportedMessage.TEXT,
    payload: TextMessagePayload
} | {
    type: SupportedMessage.IMAGE,
    payload: ImageMessagePayload
} | {
    type: SupportedMessage.UNDO,
    payload: UndoMessagePayload
} | {
    type: SupportedMessage.MOVE_SHAPE,
    payload: MoveShapeMessagePayload
}

