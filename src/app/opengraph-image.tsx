import { shareCardFor } from "@/lib/share-cards";
import { SHARE_IMAGE_SIZE, renderShareImage } from "@/lib/share-image";

// The image for the home page, and for any page that does not use pageMetadata().
export const alt = shareCardFor("/").alt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderShareImage(shareCardFor("/"));
}
