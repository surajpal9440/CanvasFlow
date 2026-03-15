import {connection, server as WebSocketServer} from 'websocket';
import http from 'http';
import { IncomingMessages, SupportedMessage } from './messages/IncomingMessages';
import { UserManager } from './user/UserManager';
import { OutgoingMessage, SupportedMessage as OutgoingSupportedMessage } from './messages/outgoingMessages';
import { InMemoryStore } from './store/InMemoryStore';

var server = http.createServer(function(request, response) {
    console.log((new Date()) + ' Received request for ' + request.url);
    response.writeHead(404);
    response.end();
});

const userManager = new UserManager();
const store = new InMemoryStore();

server.listen(8080, function() {
    console.log((new Date()) + ' Server is listening on port 8080');
});

const wsServer = new WebSocketServer({
    httpServer: server,
    autoAcceptConnections: false
});

function originIsAllowed(origin: string) {
  return true;
}

wsServer.on('request', function(request) {
    if (!originIsAllowed(request.origin)) {
      request.reject();
      console.log((new Date()) + ' Connection from origin ' + request.origin + ' rejected.');
      return;
    }
    
    var connection = request.accept('echo-protocol', request.origin);
    console.log((new Date()) + ' Connection accepted.');
    connection.on('message', function(message) {
        if (message.type === 'utf8') {
            console.log('Received Message: ' + message.utf8Data);
            // connection.sendUTF(message.utf8Data);
            requestHandler(connection, JSON.parse(message.utf8Data));
        }
    });
});


const requestHandler = (ws: connection, message: IncomingMessages) => {
    if(message.type == SupportedMessage.JOIN) {
        const {canvasId, userId, name} = message.payload;

        const users = userManager.addUser(canvasId, userId, name, ws);

        console.log('Users: ', users);

        const outgoingMessage: OutgoingMessage  = {
            type: OutgoingSupportedMessage.JOIN,
            payload: {
                canvasId,
                userId,
                name,
                users
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
        
    } else if(message.type == SupportedMessage.DRAW) {
        const {canvasId, userId, prevX, prevY, x, y, name} = message.payload;

        store.addStroke(canvasId, userId, prevX, prevY, x, y, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.DRAW,
            payload: {
                canvasId,
                userId, 
                prevX,
                prevY,
                x,
                y,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.ERASE) {
        const {canvasId, userId, x, y} = message.payload;

        store.removeStroke(canvasId, userId, x, y);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.ERASE,
            payload: {
                canvasId,
                userId,
                x, 
                y
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.LINE) {
        const {canvasId, userId, id, startX, startY, endX, endY, name} = message.payload;

        store.addLine(canvasId, userId, id, startX, startY, endX, endY, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.LINE,
            payload: {
                canvasId,
                userId,
                id,
                startX,
                startY,
                endX,
                endY,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.RECTANGLE) {
        const {canvasId, userId, id, x, y, width, height, name} = message.payload;

        store.addRectangle(canvasId, userId, id, x, y, width, height, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.RECTANGLE,
            payload: {
                canvasId,
                userId,
                id,
                x,
                y,
                width,
                height,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.CIRCLE) {
        const {canvasId, userId, id, x, y, radius, name} = message.payload;

        store.addCircle(canvasId, userId, id, x, y, radius, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.CIRCLE,
            payload: {
                canvasId,
                userId,
                id,
                x,
                y,
                radius,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.ARROW) {
        const {canvasId, userId, id, startX, startY, endX, endY, name} = message.payload;

        store.addArrow(canvasId, userId, id, startX, startY, endX, endY, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.ARROW,
            payload: {
                canvasId,
                userId,
                id,
                startX,
                startY,
                endX,
                endY,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.DIAMOND) {
        const {canvasId, userId, id, x, y, width, height, name} = message.payload;

        store.addDiamond(canvasId, userId, id, x, y, width, height, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.DIAMOND,
            payload: {
                canvasId,
                userId,
                id,
                x,
                y,
                width,
                height,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.TEXT) {
        const {canvasId, userId, id, x, y, text, name} = message.payload;

        store.addText(canvasId, userId, id, x, y, text, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.TEXT,
            payload: {
                canvasId,
                userId,
                id,
                x,
                y,
                text,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.IMAGE) {
        const {canvasId, userId, id, x, y, imageDataStr, name} = message.payload;

        store.addImage(canvasId, userId, id, x, y, imageDataStr, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.IMAGE,
            payload: {
                canvasId,
                userId,
                id,
                x,
                y,
                imageDataStr,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.UNDO) {
        const {canvasId, userId, imageDataStr, shapesStr} = message.payload;

        store.addUndo(canvasId, userId, imageDataStr, shapesStr);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.UNDO,
            payload: {
                canvasId,
                userId,
                imageDataStr,
                shapesStr
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.CURSOR) {
        const {canvasId, userId, x, y, name} = message.payload;

        store.addCursor(canvasId, userId, x, y, name);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.CURSOR,
            payload: {
                canvasId,
                userId,
                x,
                y,
                name,
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    } else if(message.type == SupportedMessage.MOVE_SHAPE) {
        const {canvasId, userId, shapeId, x, y, dx, dy, name} = message.payload;

        store.moveShape(canvasId, shapeId, dx, dy);

        const outgoingMessage: OutgoingMessage = {
            type: OutgoingSupportedMessage.MOVE_SHAPE,
            payload: {
                canvasId,
                userId,
                shapeId,
                x,
                y,
                dx,
                dy,
                name
            }
        }

        userManager.broadcast(canvasId, userId, outgoingMessage);
    }
}