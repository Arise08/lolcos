# Interactive Content Editor

A modern, interactive content editor that allows you to add images, move elements around, and edit text with ease.

## Features

- ✨ **Add Text Elements** - Double-click to edit text directly on the canvas
- 🖼️ **Add Images** - Upload and place images anywhere on the canvas
- ⬜ **Add Shapes** - Create colored shapes and customize them
- 🖱️ **Drag & Drop** - Move any element by clicking and dragging
- 🔧 **Resize Elements** - Resize images and shapes using the corner handle
- 🎨 **Customize Properties** - Edit colors, sizes, positions, and more
- 💾 **Save & Load** - Save your work as JSON and load it later
- ⌨️ **Keyboard Shortcuts** - Delete key to remove selected elements, Escape to deselect

## Installation

1. Make sure you have Python 3.7+ installed
2. Install the required dependencies:

```bash
pip install -r requirements.txt
```

## Running the Server

Simply run:

```bash
python server.py
```

Then open your browser and navigate to:

```
http://localhost:5000
```

## Usage

1. **Add Elements**: Click the "Text", "Image", or "Shape" buttons in the toolbar
2. **Move Elements**: Click and drag any element to move it around
3. **Edit Text**: Double-click on a text element to edit it
4. **Resize**: Click and drag the blue circle handle on images and shapes
5. **Customize**: Select an element to see its properties in the right panel
6. **Save**: Click "Save" to download your work as a JSON file
7. **Load**: Click "Load" to restore a previously saved project

## File Structure

```
.
├── index.html          # Main HTML file
├── server.py           # Flask server
├── requirements.txt    # Python dependencies
├── static/
│   ├── style.css      # Stylesheet
│   └── script.js      # JavaScript functionality
└── uploads/           # Uploaded files directory (created automatically)
```

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

## License

Free to use and modify for your projects!
