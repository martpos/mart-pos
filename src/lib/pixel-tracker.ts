import { useEffect } from "react";
import pixel from "react-facebook-pixel";

const options = {
  autoConfig: true,
  debug: false,
};

const PixelTracker = () => {
  useEffect(() => {
    const pixel_id = "621085610520018";
    pixel.init(pixel_id, undefined, options);
    pixel.pageView();
  }, []);
  return null;
};
export default PixelTracker;
