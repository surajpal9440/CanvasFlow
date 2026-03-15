import { useContext, useState } from "react";
import { BsShare } from "react-icons/bs";
import { Context } from "../context/ContextProvider";

const ShareButton = () => {
  const { canvasId } = useContext(Context);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (canvasId) {
      navigator.clipboard.writeText(canvasId).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <button 
      onClick={handleShare}
      className="p-1.5 rounded-md bg-blue-600 hover:bg-blue-700 transition-colors flex items-center"
    >
      <BsShare className="mr-1" size={14} />
      <span className="text-xs">{copied ? "Copied!" : "Share"}</span>
    </button>
  );
};

export default ShareButton;
