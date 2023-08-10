const fs = require("fs");
const filePath = "./Code/Source/main.js"; // Replace with the actual path to your compiled JavaScript file

// Read the file
fs.readFile(filePath, "utf8", (err, data) => {
  if (err) {
    console.error("Error reading file:", err);
    return;
  }

  // Replace "@Source/" with the actual source path
  const replacedData = data.replace(/"@Source\//g, '"./Code/Source/');

  // Write the modified data back to the file
  fs.writeFile(filePath, replacedData, "utf8", (err) => {
    if (err) {
      console.error("Error writing file:", err);
    } else {
      console.log("File path replaced successfully.");
    }
  });
});
