// utils/image.js
export const getProfileImageUrl = (filename) => {
  return filename
    ? `http://localhost:5001/user/profile-image/${encodeURIComponent(filename)}`
    : "https://placehold.co/100";
};
