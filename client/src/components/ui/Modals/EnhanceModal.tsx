import { useState } from "react";
import { MdEmojiEmotions, MdSubtitles, MdCreditCard } from "react-icons/md";

interface EnhanceModalProps {
  onClose: () => void;
}

export const EnhanceModal = ({ onClose }: EnhanceModalProps) => {
  const [options, setOptions] = useState({
    karaoke: false,
    emojis: false,
    cards: false,
  });

  const toggle = (key: keyof typeof options) =>
    setOptions({ ...options, [key]: !options[key] });

  const applyEnhancements = () => {
    console.log("Applying enhancements:", options);
    // TODO: API call to process clip
    onClose();
  };

  return (
    <div className="fixed inset-0  bg-white/40  flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[90%] max-w-md p-6 relative">
        <h2 className="text-lg font-semibold mb-1">Enhance Clip</h2>
        <p className="text-gray-500 text-sm mb-4">
          Select enhancements to apply.
        </p>

        <div className="space-y-4">
          <Toggle label="Karaoke Style" icon={<MdSubtitles />} onClick={() => toggle("karaoke")} active={options.karaoke} />
          <Toggle label="Auto Emojis" icon={<MdEmojiEmotions />} onClick={() => toggle("emojis")} active={options.emojis} />
          <Toggle label="Calling Cards" icon={<MdCreditCard />} onClick={() => toggle("cards")} active={options.cards} />
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-md">
            Cancel
          </button>
          <button
            onClick={applyEnhancements}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-500 font-medium"
          >
            Apply Enhancements
          </button>
        </div>
      </div>
    </div>
  );
};

const Toggle = ({ label, icon, onClick, active }: any) => (
  <div
    onClick={onClick}
    className={`flex justify-between items-center p-3 border rounded-lg cursor-pointer transition ${
      active ? "bg-indigo-50 border-indigo-400" : "hover:bg-gray-50 border-gray-200"
    }`}
  >
    <div className="flex items-center gap-2 text-gray-700">
      <span className="text-lg text-indigo-500">{icon}</span>
      <span className="font-medium">{label}</span>
    </div>
    <div
      className={`w-10 h-5 flex items-center rounded-full ${
        active ? "bg-indigo-500" : "bg-gray-300"
      } transition`}
    >
      <div
        className={`w-4 h-4 bg-white rounded-full transform ${
          active ? "translate-x-5" : "translate-x-1"
        } transition`}
      ></div>
    </div>
  </div>
);
