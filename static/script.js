class ContentEditor {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.selectedElement = null;
        this.elements = [];
        this.elementIdCounter = 0;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupCanvas();
    }

    setupEventListeners() {
        document.getElementById('addTextBtn').addEventListener('click', () => this.addTextElement());
        document.getElementById('addImageBtn').addEventListener('click', () => this.addImageElement());
        document.getElementById('addShapeBtn').addEventListener('click', () => this.addShapeElement());
        document.getElementById('deleteBtn').addEventListener('click', () => this.deleteSelected());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearAll());
        document.getElementById('saveBtn').addEventListener('click', () => this.save());
        document.getElementById('loadBtn').addEventListener('click', () => document.getElementById('loadInput').click());
        
        document.getElementById('imageInput').addEventListener('change', (e) => this.handleImageUpload(e));
        document.getElementById('loadInput').addEventListener('change', (e) => this.handleLoad(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Delete' && this.selectedElement) {
                this.deleteSelected();
            }
            if (e.key === 'Escape') {
                this.deselectAll();
            }
        });
    }

    setupCanvas() {
        this.canvas.addEventListener('click', (e) => {
            if (e.target === this.canvas) {
                this.deselectAll();
            }
        });
    }

    addTextElement(text = 'Double click to edit') {
        const id = `text-${this.elementIdCounter++}`;
        const element = document.createElement('div');
        element.className = 'canvas-element text-element';
        element.id = id;
        element.contentEditable = true;
        element.textContent = text;
        element.style.left = '100px';
        element.style.top = '100px';
        element.style.width = '200px';
        element.style.minHeight = '30px';

        this.setupElement(element, 'text');
        this.canvas.appendChild(element);
        this.selectElement(element);
    }

    addImageElement(src = null) {
        if (!src) {
            document.getElementById('imageInput').click();
            return;
        }

        const id = `image-${this.elementIdCounter++}`;
        const element = document.createElement('img');
        element.className = 'canvas-element image-element';
        element.id = id;
        element.src = src;
        element.style.left = '100px';
        element.style.top = '100px';
        element.draggable = false;

        this.setupElement(element, 'image');
        this.canvas.appendChild(element);
        this.selectElement(element);
    }

    addShapeElement() {
        const id = `shape-${this.elementIdCounter++}`;
        const element = document.createElement('div');
        element.className = 'canvas-element shape-element';
        element.id = id;
        element.style.left = '100px';
        element.style.top = '100px';
        element.style.width = '150px';
        element.style.height = '150px';

        this.setupElement(element, 'shape');
        this.canvas.appendChild(element);
        this.selectElement(element);
    }

    setupElement(element, type) {
        element.addEventListener('mousedown', (e) => {
            if (type === 'text' && e.target.contentEditable === 'true') {
                return; // Allow text editing
            }
            e.preventDefault();
            this.selectElement(element);
            this.startDrag(e, element);
        });

        element.addEventListener('dblclick', () => {
            if (type === 'text') {
                element.focus();
                const range = document.createRange();
                range.selectNodeContents(element);
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
            }
        });

        // Add resize handle for non-text elements
        if (type !== 'text') {
            this.addResizeHandle(element);
        }
    }

    addResizeHandle(element) {
        const handle = document.createElement('div');
        handle.className = 'resize-handle';
        element.appendChild(handle);

        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            this.startResize(e, element);
        });
    }

    startDrag(e, element) {
        this.isDragging = true;
        element.classList.add('dragging');
        
        const rect = element.getBoundingClientRect();
        const canvasRect = this.canvas.getBoundingClientRect();
        
        this.dragOffset = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };

        const onMouseMove = (e) => {
            if (!this.isDragging) return;
            
            const x = e.clientX - canvasRect.left - this.dragOffset.x;
            const y = e.clientY - canvasRect.top - this.dragOffset.y;
            
            element.style.left = Math.max(0, x) + 'px';
            element.style.top = Math.max(0, y) + 'px';
        };

        const onMouseUp = () => {
            this.isDragging = false;
            element.classList.remove('dragging');
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    startResize(e, element) {
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = parseInt(window.getComputedStyle(element).width);
        const startHeight = parseInt(window.getComputedStyle(element).height);
        const startLeft = parseInt(window.getComputedStyle(element).left);
        const startTop = parseInt(window.getComputedStyle(element).top);

        const onMouseMove = (e) => {
            const width = Math.max(50, startWidth + (e.clientX - startX));
            const height = Math.max(50, startHeight + (e.clientY - startY));
            
            element.style.width = width + 'px';
            element.style.height = height + 'px';
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            this.updateProperties();
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    selectElement(element) {
        this.deselectAll();
        this.selectedElement = element;
        element.classList.add('selected');
        this.updateProperties();
    }

    deselectAll() {
        document.querySelectorAll('.canvas-element').forEach(el => {
            el.classList.remove('selected');
        });
        this.selectedElement = null;
        this.clearProperties();
    }

    deleteSelected() {
        if (this.selectedElement) {
            this.selectedElement.remove();
            this.selectedElement = null;
            this.clearProperties();
        }
    }

    clearAll() {
        if (confirm('Are you sure you want to clear all elements?')) {
            this.canvas.innerHTML = '';
            this.selectedElement = null;
            this.clearProperties();
        }
    }

    handleImageUpload(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                this.addImageElement(event.target.result);
            };
            reader.readAsDataURL(file);
        }
        e.target.value = '';
    }

    updateProperties() {
        if (!this.selectedElement) {
            this.clearProperties();
            return;
        }

        const panel = document.getElementById('propertiesContent');
        const element = this.selectedElement;
        const type = element.classList.contains('text-element') ? 'text' :
                    element.classList.contains('image-element') ? 'image' : 'shape';

        let html = '';

        if (type === 'text') {
            html = `
                <div class="property-group">
                    <label>Text Content</label>
                    <textarea id="prop-text">${element.textContent}</textarea>
                </div>
                <div class="property-group">
                    <label>Font Size</label>
                    <input type="number" id="prop-fontSize" value="${parseInt(window.getComputedStyle(element).fontSize)}" min="8" max="72">
                </div>
                <div class="property-group">
                    <label>Color</label>
                    <div class="color-input-group">
                        <input type="color" id="prop-color" value="${this.rgbToHex(window.getComputedStyle(element).color)}" class="color-picker">
                        <input type="text" id="prop-color-text" value="${this.rgbToHex(window.getComputedStyle(element).color)}">
                    </div>
                </div>
            `;
        } else if (type === 'image') {
            html = `
                <div class="property-group">
                    <label>Image Source</label>
                    <input type="text" id="prop-src" value="${element.src}">
                </div>
                <div class="property-group">
                    <label>Upload New Image</label>
                    <input type="file" id="prop-image-upload" accept="image/*">
                </div>
            `;
        } else if (type === 'shape') {
            html = `
                <div class="property-group">
                    <label>Background Color</label>
                    <div class="color-input-group">
                        <input type="color" id="prop-bgColor" value="${this.rgbToHex(window.getComputedStyle(element).backgroundColor)}" class="color-picker">
                        <input type="text" id="prop-bgColor-text" value="${this.rgbToHex(window.getComputedStyle(element).backgroundColor)}">
                    </div>
                </div>
                <div class="property-group">
                    <label>Border Radius</label>
                    <input type="number" id="prop-borderRadius" value="${parseInt(window.getComputedStyle(element).borderRadius)}" min="0" max="50">
                </div>
            `;
        }

        // Common properties
        html += `
            <div class="property-group">
                <label>Position X</label>
                <input type="number" id="prop-x" value="${parseInt(element.style.left) || 0}">
            </div>
            <div class="property-group">
                <label>Position Y</label>
                <input type="number" id="prop-y" value="${parseInt(element.style.top) || 0}">
            </div>
            <div class="property-group">
                <label>Width</label>
                <input type="number" id="prop-width" value="${parseInt(element.style.width) || parseInt(window.getComputedStyle(element).width)}">
            </div>
            <div class="property-group">
                <label>Height</label>
                <input type="number" id="prop-height" value="${parseInt(element.style.height) || parseInt(window.getComputedStyle(element).height)}">
            </div>
            <div class="property-group">
                <label>Opacity</label>
                <input type="range" id="prop-opacity" min="0" max="1" step="0.1" value="${window.getComputedStyle(element).opacity}">
                <span id="opacity-value">${(window.getComputedStyle(element).opacity * 100).toFixed(0)}%</span>
            </div>
        `;

        panel.innerHTML = html;
        this.setupPropertyListeners(type);
    }

    setupPropertyListeners(type) {
        // Position
        document.getElementById('prop-x').addEventListener('input', (e) => {
            this.selectedElement.style.left = e.target.value + 'px';
        });
        document.getElementById('prop-y').addEventListener('input', (e) => {
            this.selectedElement.style.top = e.target.value + 'px';
        });
        document.getElementById('prop-width').addEventListener('input', (e) => {
            this.selectedElement.style.width = e.target.value + 'px';
        });
        document.getElementById('prop-height').addEventListener('input', (e) => {
            this.selectedElement.style.height = e.target.value + 'px';
        });
        document.getElementById('prop-opacity').addEventListener('input', (e) => {
            this.selectedElement.style.opacity = e.target.value;
            document.getElementById('opacity-value').textContent = (e.target.value * 100).toFixed(0) + '%';
        });

        if (type === 'text') {
            document.getElementById('prop-text').addEventListener('input', (e) => {
                this.selectedElement.textContent = e.target.value;
            });
            document.getElementById('prop-fontSize').addEventListener('input', (e) => {
                this.selectedElement.style.fontSize = e.target.value + 'px';
            });
            document.getElementById('prop-color').addEventListener('input', (e) => {
                this.selectedElement.style.color = e.target.value;
                document.getElementById('prop-color-text').value = e.target.value;
            });
            document.getElementById('prop-color-text').addEventListener('input', (e) => {
                this.selectedElement.style.color = e.target.value;
                document.getElementById('prop-color').value = e.target.value;
            });
        } else if (type === 'image') {
            document.getElementById('prop-src').addEventListener('input', (e) => {
                this.selectedElement.src = e.target.value;
            });
            document.getElementById('prop-image-upload').addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        this.selectedElement.src = event.target.result;
                        document.getElementById('prop-src').value = event.target.result;
                    };
                    reader.readAsDataURL(file);
                }
            });
        } else if (type === 'shape') {
            document.getElementById('prop-bgColor').addEventListener('input', (e) => {
                this.selectedElement.style.backgroundColor = e.target.value;
                document.getElementById('prop-bgColor-text').value = e.target.value;
            });
            document.getElementById('prop-bgColor-text').addEventListener('input', (e) => {
                this.selectedElement.style.backgroundColor = e.target.value;
                document.getElementById('prop-bgColor').value = e.target.value;
            });
            document.getElementById('prop-borderRadius').addEventListener('input', (e) => {
                this.selectedElement.style.borderRadius = e.target.value + 'px';
            });
        }
    }

    clearProperties() {
        document.getElementById('propertiesContent').innerHTML = '<p>Select an element to edit properties</p>';
    }

    rgbToHex(rgb) {
        if (rgb.startsWith('#')) return rgb;
        if (rgb === 'rgba(0, 0, 0, 0)' || rgb === 'transparent') return '#000000';
        const match = rgb.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
        if (!match) return '#000000';
        return '#' + [1, 2, 3].map(i => ('0' + parseInt(match[i]).toString(16)).slice(-2)).join('');
    }

    save() {
        const elements = Array.from(this.canvas.querySelectorAll('.canvas-element')).map(el => {
            const type = el.classList.contains('text-element') ? 'text' :
                        el.classList.contains('image-element') ? 'image' : 'shape';
            
            const data = {
                type,
                id: el.id,
                left: parseInt(el.style.left) || 0,
                top: parseInt(el.style.top) || 0,
                width: parseInt(el.style.width) || parseInt(window.getComputedStyle(el).width),
                height: parseInt(el.style.height) || parseInt(window.getComputedStyle(el).height),
                opacity: window.getComputedStyle(el).opacity
            };

            if (type === 'text') {
                data.text = el.textContent;
                data.fontSize = parseInt(window.getComputedStyle(el).fontSize);
                data.color = window.getComputedStyle(el).color;
            } else if (type === 'image') {
                data.src = el.src;
            } else if (type === 'shape') {
                data.backgroundColor = window.getComputedStyle(el).backgroundColor;
                data.borderRadius = parseInt(window.getComputedStyle(el).borderRadius);
            }

            return data;
        });

        const json = JSON.stringify(elements, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'editor-content.json';
        a.click();
        URL.revokeObjectURL(url);
    }

    handleLoad(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const elements = JSON.parse(event.target.result);
                    this.canvas.innerHTML = '';
                    elements.forEach(data => {
                        if (data.type === 'text') {
                            const el = document.createElement('div');
                            el.className = 'canvas-element text-element';
                            el.id = data.id;
                            el.contentEditable = true;
                            el.textContent = data.text;
                            el.style.left = data.left + 'px';
                            el.style.top = data.top + 'px';
                            el.style.width = data.width + 'px';
                            el.style.height = data.height + 'px';
                            el.style.fontSize = data.fontSize + 'px';
                            el.style.color = data.color;
                            el.style.opacity = data.opacity;
                            this.setupElement(el, 'text');
                            this.canvas.appendChild(el);
                        } else if (data.type === 'image') {
                            const el = document.createElement('img');
                            el.className = 'canvas-element image-element';
                            el.id = data.id;
                            el.src = data.src;
                            el.style.left = data.left + 'px';
                            el.style.top = data.top + 'px';
                            el.style.width = data.width + 'px';
                            el.style.height = data.height + 'px';
                            el.style.opacity = data.opacity;
                            el.draggable = false;
                            this.setupElement(el, 'image');
                            this.canvas.appendChild(el);
                        } else if (data.type === 'shape') {
                            const el = document.createElement('div');
                            el.className = 'canvas-element shape-element';
                            el.id = data.id;
                            el.style.left = data.left + 'px';
                            el.style.top = data.top + 'px';
                            el.style.width = data.width + 'px';
                            el.style.height = data.height + 'px';
                            el.style.backgroundColor = data.backgroundColor;
                            el.style.borderRadius = data.borderRadius + 'px';
                            el.style.opacity = data.opacity;
                            this.setupElement(el, 'shape');
                            this.canvas.appendChild(el);
                        }
                    });
                } catch (error) {
                    alert('Error loading file: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
        e.target.value = '';
    }
}

// Initialize editor when page loads
document.addEventListener('DOMContentLoaded', () => {
    new ContentEditor();
});
