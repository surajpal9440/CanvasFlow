import React, { useRef, useState, useEffect, useContext } from "react";
import { Context } from "../context/ContextProvider";
import {
  BsCursor,
  BsHandIndex,
  BsSquare,
  BsDiamond,
  BsCircle,
  BsArrowRight,
  BsSlash,
  BsPencil,
  BsTypeH1,
  BsImage,
  BsEraser,
  BsList,
} from "react-icons/bs";
import ProfileMenu from "../components/ProfileMenu";
import ShareButton from "../components/ShareButton";
import Toolbar from "../components/Toolbar";
import { motion } from "framer-motion";

const Dashboard = () => {
  const [currentTool, setCurrentTool] = useState("pencil");
  const [socket, setSocket] = useState(null);
  const [userId] = useState(Math.floor(Math.random() * 1000).toString());
  const { username, canvasId } = useContext(Context);
  const [startPoint, setStartPoint] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastCanvas, setLastCanvas] = useState(null);
  const [users, setUsers] = useState([]);
  const [undoHistory, setUndoHistory] = useState([]);

  // Image Preview State
  const [previewImage, setPreviewImage] = useState(null);
  const [imagePos, setImagePos] = useState({ x: 0, y: 0 });
  const [imageSize, setImageSize] = useState({ width: 200, height: 200 });
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isResizingImage, setIsResizingImage] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const bgCanvasRef = useRef();
  const canvasRef = useRef();
  const prevXRef = useRef(null);
  const prevYRef = useRef(null);
  const fileInputRef = useRef(null);

  const [shapes, setShapes] = useState([]);
  const [draggingShapeId, setDraggingShapeId] = useState(null);

  const tools = [
    { id: "select", icon: BsCursor, tooltip: "Select" },
    { id: "hand", icon: BsHandIndex, tooltip: "Hand" },
    { id: "rectangle", icon: BsSquare, tooltip: "Rectangle" },
    { id: "diamond", icon: BsDiamond, tooltip: "Diamond" },
    { id: "circle", icon: BsCircle, tooltip: "Circle" },
    { id: "arrow", icon: BsArrowRight, tooltip: "Arrow" },
    { id: "line", icon: BsSlash, tooltip: "Line" },
    { id: "pencil", icon: BsPencil, tooltip: "Pencil" },
    { id: "text", icon: BsTypeH1, tooltip: "Text" },
    { id: "image", icon: BsImage, tooltip: "Image" },
    { id: "eraser", icon: BsEraser, tooltip: "Eraser" },
  ];

  const getCursorCSS = (tool) => {
    switch (tool) {
      case "pencil":
        return "cursor-crosshair";
      case "eraser":
        return "cursor-crosshair";
      case "select":
        return "cursor-default";
      case "hand":
        return "cursor-grab";
      case "rectangle":
      case "diamond":
      case "circle":
        return "cursor-crosshair";
      case "arrow":
      case "line":
        return "cursor-crosshair";
      case "text":
        return "cursor-text";
      case "image":
        return "cursor-pointer";
      default:
        return "cursor-default";
    }
  };

  useEffect(() => {
    const context = canvasRef.current.getContext("2d");

    const ws = new WebSocket("ws://localhost:8080", "echo-protocol");
    setSocket(ws);

    ws.onopen = () => {
      console.log("Connected to server");
      ws.send(
        JSON.stringify({
          type: "JOIN",
          payload: {
            name: username,
            canvasId,
            userId,
          },
        })
      );
    };

    ws.onmessage = (message) => {
      try {
        const { payload, type } = JSON.parse(message.data);
        if (type === "JOIN") {
          // const user = {
          //   ...payload,
          //   x: 0,
          //   y: 0,
          // };
          // setUsers((users) => [...users, user]);
          setUsers(payload.users);
        } else if (type === "DRAW") {
          const bgContext = bgCanvasRef.current?.getContext("2d");
          if (bgContext) {
            bgContext.beginPath();
            bgContext.lineWidth = 2;
            bgContext.lineCap = "round";
            bgContext.strokeStyle = "white";
            bgContext.moveTo(payload.prevX, payload.prevY);
            bgContext.lineTo(payload.x, payload.y);
            bgContext.stroke();
          }
        } else if (type === "ERASE") {
          const bgContext = bgCanvasRef.current?.getContext("2d");
          if (bgContext) {
            bgContext.clearRect(payload.x - 5, payload.y - 5, 10, 10);
          }
        } else if (type === "LINE") {
          setShapes(prev => [...prev, { type: 'line', ...payload }]);
        } else if (type === "RECTANGLE") {
          setShapes(prev => [...prev, { type: 'rectangle', ...payload }]);
        } else if (type === "CIRCLE") {
          setShapes(prev => [...prev, { type: 'circle', ...payload }]);
        } else if (type === "ARROW") {
          setShapes(prev => [...prev, { type: 'arrow', ...payload }]);
        } else if (type === "DIAMOND") {
          setShapes(prev => [...prev, { type: 'diamond', ...payload }]);
        } else if (type === "TEXT") {
          setShapes(prev => [...prev, { type: 'text', ...payload }]);
        } else if (type === "IMAGE") {
          const img = new Image();
          img.onload = () => {
            setShapes(prev => [...prev, { type: 'image', ...payload, imgElement: img }]);
          };
          img.src = payload.imageDataStr;
        } else if (type === "MOVE_SHAPE") {
          setShapes(prev => prev.map(s => {
            if (s.id === payload.shapeId) {
              if (s.type === 'line' || s.type === 'arrow') {
                return { ...s, startX: s.startX + payload.dx, startY: s.startY + payload.dy, endX: s.endX + payload.dx, endY: s.endY + payload.dy };
              } else {
                return { ...s, x: s.x + payload.dx, y: s.y + payload.dy };
              }
            }
            return s;
          }));
        } else if (type == "CURSOR") {
          setUsers((prevUsers) =>
            prevUsers.map((user) => {
              if (user.userId == payload.userId) {
                return {
                  ...user,
                  x: payload.x,
                  y: payload.y,
                };
              }

              return user;
            })
          );
        } else if (type == "LEAVE") {
          setUsers((prevUsers) =>
            prevUsers.filter((user) => user.userId != payload.userId)
          );
        } else if (type === "UNDO") {
          const bgContext = bgCanvasRef.current?.getContext("2d");
          if (bgContext && payload.imageDataStr) {
            const img = new Image();
            img.onload = () => {
              bgContext.clearRect(0, 0, bgCanvasRef.current.width, bgCanvasRef.current.height);
              bgContext.drawImage(img, 0, 0);
            };
            img.src = payload.imageDataStr;
          }
          if (payload.shapesStr) {
            try {
              const parsedShapes = JSON.parse(payload.shapesStr);
              const readyShapes = parsedShapes.map(s => {
                  if (s.type === 'image' && s.imageDataStr) {
                      const img = new Image();
                      img.onload = () => {
                          setShapes(prev => prev.map(old => old.id === s.id ? {...old, imgElement: img} : old));
                      };
                      img.src = s.imageDataStr;
                  }
                  return s;
              });
              setShapes(readyShapes);
            } catch(e) {}
          }
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

      ws.onerror = (error) => {
        console.error("WebSocket Error: ", error);
      };

      ws.onclose = () => {
        console.log("Disconnected from server");
      };

      return () => {
        ws.close();
        setSocket(null);
      };
    }, []);

  const sendMoveShapeMessage = (shapeId, x, y, dx, dy) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    socket.send(
      JSON.stringify({
        type: "MOVE_SHAPE",
        payload: { canvasId, userId, shapeId, x, y, dx, dy, name: username },
      })
    );
  };

  const sendDrawMessage = (prevX, prevY, x, y) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    console.log("asafasdf");
    socket.send(
      JSON.stringify({
        type: "DRAW",
        payload: {
          canvasId,
          userId,
          prevX,
          prevY,
          x,
          y,
        },
      })
    );
  };

  const sendEraseMessage = (x, y) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "ERASE",
        payload: {
          canvasId,
          userId,
          x,
          y,
        },
      })
    );
  };

  const sendLineMessage = (id, startX, startY, endX, endY) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "LINE",
        payload: {
          canvasId,
          userId,
          id,
          startX,
          startY,
          endX,
          endY,
          name: username,
        },
      })
    );
  };

  const sendRectangleMessage = (id, x, y, width, height) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "RECTANGLE",
        payload: {
          canvasId,
          userId,
          id,
          x,
          y,
          width,
          height,
          name: username,
        },
      })
    );
  };

  const sendCircleMessage = (id, x, y, radius) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "CIRCLE",
        payload: {
          canvasId,
          userId,
          id,
          x,
          y,
          radius,
          name: username,
        },
      })
    );
  };

  const sendUndoMessage = (imageDataStr, shapesStr) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "UNDO",
        payload: {
          canvasId,
          userId,
          imageDataStr,
          shapesStr
        },
      })
    );
  };

  const sendArrowMessage = (id, startX, startY, endX, endY) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "ARROW",
        payload: {
          canvasId,
          userId,
          id,
          startX,
          startY,
          endX,
          endY,
          name: username,
        },
      })
    );
  };

  const sendDiamondMessage = (id, x, y, width, height) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "DIAMOND",
        payload: {
          canvasId,
          userId,
          id,
          x,
          y,
          width,
          height,
          name: username,
        },
      })
    );
  };

  const sendTextMessage = (id, x, y, text) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "TEXT",
        payload: {
          canvasId,
          userId,
          id,
          x,
          y,
          text,
          name: username,
        },
      })
    );
  };

  const sendImageMessage = (id, x, y, imageDataStr) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(
      JSON.stringify({
        type: "IMAGE",
        payload: {
          canvasId,
          userId,
          id,
          x,
          y,
          imageDataStr,
          name: username,
        },
      })
    );
  };

  const handleToolChange = (toolId) => {
    setCurrentTool(toolId);
  };

  const saveCanvasState = () => {
    if (canvasRef.current) {
      setLastCanvas(
        canvasRef.current
          .getContext("2d")
          .getImageData(0, 0, canvasRef.current.width, canvasRef.current.height)
      );
    }
  };

  const pushToUndoHistory = () => {
    if (bgCanvasRef.current) {
      const imageDataStr = bgCanvasRef.current.toDataURL();
      setUndoHistory((prev) => [...prev, { imageDataStr, shapes: [...shapes] }]);
    }
  };

  const handleUndo = () => {
    if (undoHistory.length > 0) {
      const newHistory = [...undoHistory];
      const lastState = newHistory.pop();
      setUndoHistory(newHistory);

      const context = bgCanvasRef.current.getContext("2d");
      const img = new Image();
      img.onload = () => {
        context.clearRect(0, 0, bgCanvasRef.current.width, bgCanvasRef.current.height);
        context.drawImage(img, 0, 0);
      };
      
      let payloadState;
      if (typeof lastState === 'string') {
        img.src = lastState;
        payloadState = { imageDataStr: lastState };
      } else {
        if (lastState.imageDataStr) img.src = lastState.imageDataStr;
        if (lastState.shapes) setShapes(lastState.shapes);
        payloadState = { 
          imageDataStr: lastState.imageDataStr, 
          shapesStr: JSON.stringify(lastState.shapes.map(s => ({...s, imgElement: undefined}))) 
        };
      }

      sendUndoMessage(payloadState.imageDataStr, payloadState.shapesStr);
    }
  };

  const drawShapes = (ctx) => {
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    shapes.forEach(shape => {
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#ACD3ED";
      ctx.fillStyle = shape.type === 'arrow' ? "#ACD3ED" : "white";

      if (shape.type === 'line') {
        ctx.moveTo(shape.startX, shape.startY);
        ctx.lineTo(shape.endX, shape.endY);
        ctx.stroke();
      } else if (shape.type === 'rectangle') {
        ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
      } else if (shape.type === 'circle') {
        ctx.arc(shape.x, shape.y, shape.radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (shape.type === 'arrow') {
        ctx.moveTo(shape.startX, shape.startY);
        ctx.lineTo(shape.endX, shape.endY);
        ctx.stroke();
        const angle = Math.atan2(shape.endY - shape.startY, shape.endX - shape.startX);
        ctx.beginPath();
        ctx.moveTo(shape.endX, shape.endY);
        ctx.lineTo(shape.endX - 10 * Math.cos(angle - Math.PI / 6), shape.endY - 10 * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(shape.endX - 10 * Math.cos(angle + Math.PI / 6), shape.endY - 10 * Math.sin(angle + Math.PI / 6));
        ctx.lineTo(shape.endX, shape.endY);
        ctx.fill();
        ctx.stroke();
      } else if (shape.type === 'diamond') {
        const halfWidth = shape.width / 2;
        const halfHeight = shape.height / 2;
        const centerX = shape.x + halfWidth;
        const centerY = shape.y + halfHeight;
        ctx.moveTo(centerX, shape.y);
        ctx.lineTo(shape.x + shape.width, centerY);
        ctx.lineTo(centerX, shape.y + shape.height);
        ctx.lineTo(shape.x, centerY);
        ctx.closePath();
        ctx.stroke();
      } else if (shape.type === 'text') {
        ctx.font = "24px Arial";
        ctx.fillText(shape.text, shape.x, shape.y);
      } else if (shape.type === 'image' && shape.imgElement) {
        ctx.drawImage(shape.imgElement, shape.x, shape.y, shape.width || shape.imgElement.width, shape.height || shape.imgElement.height);
      }
    });
  };

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      drawShapes(ctx);
    }
  }, [shapes]);

  const restoreCanvasState = () => {
    // Deprecated for shapes, kept for API compat
  };

  const handleCanvasAction = (e) => {
    const context = canvasRef.current?.getContext("2d");
    const bgContext = bgCanvasRef.current?.getContext("2d");
    const x = e.nativeEvent.offsetX;
    const y = e.nativeEvent.offsetY;

    if (currentTool === 'hand' && draggingShapeId) {
      const dx = x - prevXRef.current;
      const dy = y - prevYRef.current;
      setShapes(prev => prev.map(s => {
        if (s.id === draggingShapeId) {
          if (s.type === 'line' || s.type === 'arrow') {
            return { ...s, startX: s.startX + dx, startY: s.startY + dy, endX: s.endX + dx, endY: s.endY + dy };
          } else {
            return { ...s, x: s.x + dx, y: s.y + dy };
          }
        }
        return s;
      }));
      sendMoveShapeMessage(draggingShapeId, x, y, dx, dy);
      prevXRef.current = x;
      prevYRef.current = y;
      return;
    }

    if (context && prevXRef.current !== null && prevYRef.current !== null) {
      if (currentTool === "pencil") {
        bgContext.beginPath();
        bgContext.lineWidth = 2;
        bgContext.lineCap = "round";
        bgContext.strokeStyle = "#ACD3ED";
        bgContext.moveTo(prevXRef.current, prevYRef.current);
        bgContext.lineTo(x, y);
        bgContext.stroke();
        sendDrawMessage(prevXRef.current, prevYRef.current, x, y);
      } else if (currentTool === "eraser") {
        bgContext.clearRect(x - 5, y - 5, 10, 10);
        sendEraseMessage(x, y);

        setShapes(prev => {
          let shapeErased = false;
          let erasedShapeId = null;
          const remainingShapes = prev.filter(s => {
            if (s.type === 'rectangle' || s.type === 'diamond' || s.type === 'image') {
              const bx = s.type === 'rectangle' ? s.width : s.width; 
              const by = s.type === 'rectangle' ? s.height : s.height;
              const minX = Math.min(s.x, s.x + bx);
              const maxX = Math.max(s.x, s.x + bx);
              const minY = Math.min(s.y, s.y + by);
              const maxY = Math.max(s.y, s.y + by);
              if (x >= minX - 5 && x <= maxX + 5 && y >= minY - 5 && y <= maxY + 5) { shapeErased = true; erasedShapeId = s.id; return false; }
            } else if (s.type === 'circle') {
              if ((x - s.x)**2 + (y - s.y)**2 <= (s.radius + 5)**2) { shapeErased = true; erasedShapeId = s.id; return false; }
            } else if (s.type === 'text') {
              if (x >= s.x - 5 && y >= s.y - 35 && x <= s.x + 105 && y <= s.y + 15) { shapeErased = true; erasedShapeId = s.id; return false; }
            } else if (s.type === 'line' || s.type === 'arrow') {
              const minX = Math.min(s.startX, s.endX) - 15; const maxX = Math.max(s.startX, s.endX) + 15;
              const minY = Math.min(s.startY, s.endY) - 15; const maxY = Math.max(s.startY, s.endY) + 15;
              if (x >= minX && x <= maxX && y >= minY && y <= maxY) { shapeErased = true; erasedShapeId = s.id; return false; }
            }
            return true;
          });
          
          if (shapeErased && erasedShapeId) {
             setTimeout(() => {
                 sendUndoMessage(bgCanvasRef.current.toDataURL(), JSON.stringify(remainingShapes.map(s => ({...s, imgElement: undefined}))));
             }, 0);
          }
          return remainingShapes;
        });
      } else if (isDrawing && startPoint) {
        drawShapes(context); // render bg shapes
        // draw temporary active shape
        context.beginPath();
        context.lineWidth = 2;
        context.lineCap = "round";
        context.strokeStyle = "#ACD3ED";

        if (currentTool === "line") {
          context.moveTo(startPoint.x, startPoint.y);
          context.lineTo(x, y);
          context.stroke();
        } else if (currentTool === "rectangle") {
          context.strokeRect(startPoint.x, startPoint.y, x - startPoint.x, y - startPoint.y);
        } else if (currentTool === "circle") {
          context.arc(startPoint.x, startPoint.y, Math.sqrt((startPoint.x - x) ** 2 + (startPoint.y - y) ** 2), 0, 2 * Math.PI);
          context.stroke();
        } else if (currentTool === "arrow") {
          context.moveTo(startPoint.x, startPoint.y);
          context.lineTo(x, y);
          context.stroke();
          context.fillStyle = "#ACD3ED";
          const angle = Math.atan2(y - startPoint.y, x - startPoint.x);
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x - 10 * Math.cos(angle - Math.PI / 6), y - 10 * Math.sin(angle - Math.PI / 6));
          context.lineTo(x - 10 * Math.cos(angle + Math.PI / 6), y - 10 * Math.sin(angle + Math.PI / 6));
          context.lineTo(x, y);
          context.fill();
          context.stroke();
        } else if (currentTool === "diamond") {
          const width = x - startPoint.x;
          const height = y - startPoint.y;
          const centerX = startPoint.x + width / 2;
          const centerY = startPoint.y + height / 2;
          context.moveTo(centerX, startPoint.y);
          context.lineTo(startPoint.x + width, centerY);
          context.lineTo(centerX, startPoint.y + height);
          context.lineTo(startPoint.x, centerY);
          context.closePath();
          context.stroke();
        }
      }

      if (currentTool === "pencil" || currentTool === "eraser" || (currentTool === "hand" && !draggingShapeId)) {
      }
      prevXRef.current = x;
      prevYRef.current = y;
    }
  };

  const commitImageToCanvas = () => {
    if (previewImage) {
      pushToUndoHistory();
      const id = `${userId}-${Date.now()}`;
      const img = new Image();
      img.onload = () => {
        setShapes(prev => [...prev, { id, type: 'image', x: imagePos.x, y: imagePos.y, width: imageSize.width, height: imageSize.height, imgElement: img, imageDataStr: previewImage }]);
        sendImageMessage(id, imagePos.x, imagePos.y, previewImage);
        setPreviewImage(null);
      };
      img.src = previewImage;
    }
  };

  const handleImageOverlayMouseDown = (e, type) => {
    e.stopPropagation();
    if (type === 'resize') {
      setIsResizingImage(true);
    } else {
      setIsDraggingImage(true);
      setDragOffset({
        x: e.clientX - imagePos.x,
        y: e.clientY - imagePos.y
      });
    }
  };

  const handleMouseMoveGlobal = (e) => {
    if (isDraggingImage) {
      setImagePos({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    } else if (isResizingImage) {
      setImageSize({
        width: Math.max(50, e.clientX - imagePos.x),
        height: Math.max(50, e.clientY - imagePos.y)
      });
    }
  };

  const handleMouseUpGlobal = () => {
    setIsDraggingImage(false);
    setIsResizingImage(false);
  };

  useEffect(() => {
    if (isDraggingImage || isResizingImage) {
      window.addEventListener('mousemove', handleMouseMoveGlobal);
      window.addEventListener('mouseup', handleMouseUpGlobal);
    } else {
      window.removeEventListener('mousemove', handleMouseMoveGlobal);
      window.removeEventListener('mouseup', handleMouseUpGlobal);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMoveGlobal);
      window.removeEventListener('mouseup', handleMouseUpGlobal);
    };
  }, [isDraggingImage, isResizingImage, imagePos, dragOffset]);

  const handleMouseDown = (e) => {
    const x = e.nativeEvent.offsetX;
    const y = e.nativeEvent.offsetY;

    prevXRef.current = x;
    prevYRef.current = y;

    if (currentTool === "hand" || currentTool === "select") {
      for (let i = shapes.length - 1; i >= 0; i--) {
        const s = shapes[i];
        if (s.type === 'rectangle' || s.type === 'diamond' || s.type === 'image') {
          const bx = s.type === 'rectangle' ? s.width : s.width;
          const by = s.type === 'rectangle' ? s.height : s.height;

          // Normalize bounds handling negative width/height
          const minX = Math.min(s.x, s.x + bx);
          const maxX = Math.max(s.x, s.x + bx);
          const minY = Math.min(s.y, s.y + by);
          const maxY = Math.max(s.y, s.y + by);

          if (x >= minX && x <= maxX && y >= minY && y <= maxY) { setDraggingShapeId(s.id); return; }
        } else if (s.type === 'circle') {
          if ((x - s.x) ** 2 + (y - s.y) ** 2 <= s.radius ** 2) { setDraggingShapeId(s.id); return; }
        } else if (s.type === 'text') {
          if (x >= s.x && y >= s.y - 30 && x <= s.x + 100 && y <= s.y + 10) { setDraggingShapeId(s.id); return; }
        } else if (s.type === 'line' || s.type === 'arrow') {
          const minX = Math.min(s.startX, s.endX) - 10; const maxX = Math.max(s.startX, s.endX) + 10;
          const minY = Math.min(s.startY, s.endY) - 10; const maxY = Math.max(s.startY, s.endY) + 10;
          if (x >= minX && x <= maxX && y >= minY && y <= maxY) { setDraggingShapeId(s.id); return; }
        }
      }
      return;
    }

    if (currentTool !== "select" && currentTool !== "hand") {
      pushToUndoHistory();
    }

    if (["line", "rectangle", "circle", "arrow", "diamond"].includes(currentTool)) {
      setIsDrawing(true);
      setStartPoint({ x, y });
    }
  };

  const handleMouseUp = (e) => {
    if (currentTool === 'hand' || currentTool === 'select') {
      setDraggingShapeId(null);
      return;
    }

    const x = e.nativeEvent.offsetX;
    const y = e.nativeEvent.offsetY;
    const id = `${userId}-${Date.now()}`;

    if (currentTool === "line" && isDrawing && startPoint) {
      setShapes(prev => [...prev, { id, type: 'line', startX: startPoint.x, startY: startPoint.y, endX: x, endY: y }]);
      sendLineMessage(id, startPoint.x, startPoint.y, x, y);
    } else if (currentTool === "rectangle" && isDrawing && startPoint) {
      setShapes(prev => [...prev, { id, type: 'rectangle', x: startPoint.x, y: startPoint.y, width: x - startPoint.x, height: y - startPoint.y }]);
      sendRectangleMessage(id, startPoint.x, startPoint.y, x - startPoint.x, y - startPoint.y);
    } else if (currentTool === "circle" && isDrawing && startPoint) {
      const radius = Math.sqrt((startPoint.x - x) ** 2 + (startPoint.y - y) ** 2);
      setShapes(prev => [...prev, { id, type: 'circle', x: startPoint.x, y: startPoint.y, radius }]);
      sendCircleMessage(id, startPoint.x, startPoint.y, radius);
    } else if (currentTool === "arrow" && isDrawing && startPoint) {
      setShapes(prev => [...prev, { id, type: 'arrow', startX: startPoint.x, startY: startPoint.y, endX: x, endY: y }]);
      sendArrowMessage(id, startPoint.x, startPoint.y, x, y);
    } else if (currentTool === "diamond" && isDrawing && startPoint) {
      setShapes(prev => [...prev, { id, type: 'diamond', x: startPoint.x, y: startPoint.y, width: x - startPoint.x, height: y - startPoint.y }]);
      sendDiamondMessage(id, startPoint.x, startPoint.y, x - startPoint.x, y - startPoint.y);
    } else if (currentTool === "text") {
      const text = prompt("Enter text:");
      if (text) {
        setShapes(prev => [...prev, { id, type: 'text', x, y, text }]);
        sendTextMessage(id, x, y, text);
      }
    } else if (currentTool === "image") {
      setStartPoint({ x, y });
      setImagePos({ x, y });
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    }

    setIsDrawing(false);
    setStartPoint(null);
    prevXRef.current = null;
    prevYRef.current = null;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && startPoint) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Pre-calculate a reasonable starting size
          const maxWidth = Math.min(400, img.width);
          const ratio = maxWidth / img.width;
          setImageSize({
            width: maxWidth,
            height: img.height * ratio
          });
          setPreviewImage(event.target.result);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCursorMove = (e) => {
    socket.send(
      JSON.stringify({
        type: "CURSOR",
        payload: {
          canvasId,
          userId,
          x: e.nativeEvent.offsetX,
          y: e.nativeEvent.offsetY,
        },
      })
    );
  };

  useEffect(() => {
    console.log("users: ", users);
  }, [users]);

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-[#121212] text-gray-300"
      onMouseMove={handleCursorMove}
    >
      {users?.map((user) => {
        if (!user) return;
        if (user.userId == userId) return;

        return (
          <motion.div
            id={`${user.userId}`}
            className="z-50 inline-block"
            animate={{ x: user.x, y: user.y }}
          >
            <BsCursor />
            {user.name}
          </motion.div>
        );
      })}
      <div className="fixed left-3 top-3 z-10">
        <button className="p-1.5 rounded-md bg-[#1e1e1e] hover:bg-[#2a2a2a] transition-colors text-gray-300">
          <BsList size={18} />
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept="image/*"
        onChange={handleImageUpload}
      />

      <Toolbar
        tools={tools}
        currentTool={currentTool}
        handleToolChange={handleToolChange}
        handleUndo={handleUndo}
      />

      <div className="fixed right-3 top-3 flex items-center space-x-2 z-10">
        <ShareButton />
        <ProfileMenu />
      </div>

      {previewImage && (
        <div
          className="fixed z-40 border-2 border-blue-500 border-dashed"
          style={{
            left: `${imagePos.x}px`,
            top: `${imagePos.y}px`,
            width: `${imageSize.width}px`,
            height: `${imageSize.height}px`,
            cursor: 'move'
          }}
          onMouseDown={(e) => handleImageOverlayMouseDown(e, 'drag')}
        >
          <img
            src={previewImage}
            alt="Preview"
            className="w-full h-full object-contain pointer-events-none"
          />
          <div
            className="absolute -bottom-3 -right-3 w-6 h-6 bg-blue-500 rounded-full cursor-se-resize flex items-center justify-center text-white text-xs font-bold"
            onMouseDown={(e) => handleImageOverlayMouseDown(e, 'resize')}
          >
            \
          </div>
          <button
            className="absolute -top-10 right-0 bg-blue-600 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-700 shadow-md whitespace-nowrap"
            onClick={(e) => { e.stopPropagation(); commitImageToCanvas(); }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            Stamp Image
          </button>
          <button
            className="absolute -top-10 left-0 bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700 shadow-md whitespace-nowrap"
            onClick={(e) => { e.stopPropagation(); setPreviewImage(null); }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            Cancel
          </button>
        </div>
      )}

      <div className="relative w-screen h-screen">
        <canvas
          className="absolute top-0 left-0 bg-[#121212]"
          ref={bgCanvasRef}
          height={window.innerHeight}
          width={window.innerWidth}
        />
        <canvas
          className={`absolute top-0 left-0 bg-transparent ${getCursorCSS(currentTool)}`}
          ref={canvasRef}
          height={window.innerHeight}
          width={window.innerWidth}
          onMouseDown={handleMouseDown}
          onMouseMove={handleCanvasAction}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            if (isDrawing) {
              setIsDrawing(false);
            }
            prevXRef.current = null;
            prevYRef.current = null;
          }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
