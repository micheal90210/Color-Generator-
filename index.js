// Get DOM elements
const toast = document.getElementById("toast");

// Color conversion utilities
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}

function rgbToCmyk(r, g, b) {
    let c = 1 - (r / 255);
    let m = 1 - (g / 255);
    let y = 1 - (b / 255);
    let k = Math.min(c, m, y);

    if (k === 1) {
        return { c: 0, m: 0, y: 0, k: 100 };
    }

    c = Math.round(((c - k) / (1 - k)) * 100);
    m = Math.round(((m - k) / (1 - k)) * 100);
    y = Math.round(((y - k) / (1 - k)) * 100);
    k = Math.round(k * 100);

    return { c, m, y, k };
}

function rgbToHsb(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    let s = max === 0 ? 0 : delta / max;
    let v = max;

    if (delta !== 0) {
        if (max === r) {
            h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
        } else if (max === g) {
            h = ((b - r) / delta + 2) / 6;
        } else {
            h = ((r - g) / delta + 4) / 6;
        }
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        b: Math.round(v * 100)
    };
}

function hslToRgb(h, s, l) {
    s /= 100;
    l /= 100;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;

    let r = 0, g = 0, b = 0;

    if (h >= 0 && h < 60) {
        r = c; g = x; b = 0;
    } else if (h >= 60 && h < 120) {
        r = x; g = c; b = 0;
    } else if (h >= 120 && h < 180) {
        r = 0; g = c; b = x;
    } else if (h >= 180 && h < 240) {
        r = 0; g = x; b = c;
    } else if (h >= 240 && h < 300) {
        r = x; g = 0; b = c;
    } else if (h >= 300 && h < 360) {
        r = c; g = 0; b = x;
    }

    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

// WCAG contrast calculation
function getRelativeLuminance(r, g, b) {
    const rsRGB = r / 255;
    const gsRGB = g / 255;
    const bsRGB = b / 255;

    const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
    const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
    const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

    return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}

function getContrastRatio(rgb1, rgb2) {
    const lum1 = getRelativeLuminance(rgb1.r, rgb1.g, rgb1.b);
    const lum2 = getRelativeLuminance(rgb2.r, rgb2.g, rgb2.b);

    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);

    return (lighter + 0.05) / (darker + 0.05);
}

function getContrastingTextColor(bgColor) {
    const rgb = hexToRgb(bgColor);
    const whiteContrast = getContrastRatio(rgb, { r: 255, g: 255, b: 255 });
    const blackContrast = getContrastRatio(rgb, { r: 0, g: 0, b: 0 });

    // WCAG AA standard requires 4.5:1 for normal text
    return whiteContrast > blackContrast ? '#FFFFFF' : '#000000';
}

// Generate monochromatic color palette
function generateMonochromaticPalette() {
    // Generate random base hue (0-360)
    const baseHue = Math.floor(Math.random() * 360);

    // Generate 5 colors with different lightness values
    // Using saturation between 50-70% for vibrant but cohesive colors
    const baseSaturation = 50 + Math.floor(Math.random() * 20);

    // Lightness values: from dark to light
    const lightnessValues = [25, 40, 55, 70, 85];

    const colors = lightnessValues.map(lightness => {
        const rgb = hslToRgb(baseHue, baseSaturation, lightness);
        return rgbToHex(rgb.r, rgb.g, rgb.b);
    });

    return colors;
}

// Update color box with appropriate format
function updateColorBox(section, index, hexColor) {
    const rgb = hexToRgb(hexColor);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    const hsb = rgbToHsb(rgb.r, rgb.g, rgb.b);
    const textColor = getContrastingTextColor(hexColor);

    // Get the color box element
    const colorBox = document.querySelector(`.color-box[data-section="${section}"][data-index="${index}"]`);

    if (!colorBox) return;

    // Update background and text color
    colorBox.style.backgroundColor = hexColor;
    colorBox.style.color = textColor;

    // Update the appropriate format display based on section
    let displayText = '';
    switch (section) {
        case 'hex':
            displayText = hexColor;
            document.getElementById(`hex-${index}`).textContent = displayText;
            break;
        case 'rgb':
            displayText = `${rgb.r}, ${rgb.g}, ${rgb.b}`;
            document.getElementById(`rgb-${index}`).textContent = displayText;
            break;
        case 'cmyk':
            displayText = `${cmyk.c}, ${cmyk.m}, ${cmyk.y}, ${cmyk.k}`;
            document.getElementById(`cmyk-${index}`).textContent = displayText;
            break;
        case 'hsb':
            displayText = `${hsb.h}°, ${hsb.s}%, ${hsb.b}%`;
            document.getElementById(`hsb-${index}`).textContent = displayText;
            break;
    }
}

// Copy to clipboard functionality
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showToast();
        }).catch(err => {
            console.error('Failed to copy:', err);
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        document.execCommand('copy');
        showToast();
    } catch (err) {
        console.error('Fallback copy failed:', err);
    }

    document.body.removeChild(textArea);
}

function showToast() {
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Generate palette for a specific section
function generatePaletteForSection(section) {
    const palette = generateMonochromaticPalette();
    palette.forEach((color, index) => {
        updateColorBox(section, index, color);
    });
}

// Event listeners for generate buttons
document.querySelectorAll('.generate-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const section = btn.getAttribute('data-section');
        generatePaletteForSection(section);
    });
});

// Copy button event listeners
document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const section = btn.getAttribute('data-section');
        const index = btn.getAttribute('data-index');
        const codeElement = document.getElementById(`${section}-${index}`);
        if (codeElement) {
            copyToClipboard(codeElement.textContent);
        }
    });
});

// Generate initial palettes for all sections on page load
window.addEventListener('load', () => {
    ['hex', 'rgb', 'cmyk', 'hsb'].forEach(section => {
        generatePaletteForSection(section);
    });
});