import React, { useState } from "react";
import { Sprout } from "lucide-react";
import { CropId } from "../types/mandi";

const CROP_IMAGE_MAP: Record<CropId, string> = {
  [CropId.PADDY]: "/src/assets/images/crop_paddy_1796455479129.jpg",
  [CropId.WHEAT]: "/src/assets/images/crop_wheat_1796455479432.jpg",
  [CropId.MAIZE]: "/src/assets/images/crop_maize_1796455479787.jpg",
  [CropId.POTATO]: "/src/assets/images/crop_potato_1796455479501.jpg",
  [CropId.MAKHANA]: "/src/assets/images/crop_makhana_1796455479686.jpg",
};

interface CropThumbnailProps {
  cropId: CropId;
  cropName: string;
  sizeClass?: string;
}

export const CropThumbnail: React.FC<CropThumbnailProps> = ({
  cropId,
  cropName,
  sizeClass = "w-11 h-11",
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${sizeClass} rounded-xl bg-gradient-to-br from-[#EAF3ED] to-[#F8EED8] border border-[#DCE2D8] flex items-center justify-center shrink-0`}
        aria-label={cropName}
      >
        <Sprout className="w-5 h-5 text-[#155E3A]" />
      </div>
    );
  }

  return (
    <img
      src={CROP_IMAGE_MAP[cropId]}
      alt={`${cropName} harvest grain`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-xl object-cover border border-black/10 shrink-0`}
    />
  );
};
