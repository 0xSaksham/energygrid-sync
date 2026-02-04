const generateSerialNumbers = (count) => {
  return Array.from({ length: count }, (_, i) => {
    return `SN-${String(i).padStart(3, "0")}`;
  });
};

const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

module.exports = { generateSerialNumbers, chunkArray };
