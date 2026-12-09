import ImageTracer from 'imagetracerjs';

const PLAN_COLORS = [
  { r: 7, g: 16, b: 38, a: 0 },
  { r: 11, g: 25, b: 56, a: 255 },
  { r: 14, g: 33, b: 71, a: 255 },
  { r: 22, g: 59, b: 117, a: 255 },
  { r: 29, g: 78, b: 216, a: 255 },
  { r: 56, g: 189, b: 248, a: 255 },
  { r: 96, g: 165, b: 250, a: 255 },
  { r: 147, g: 197, b: 253, a: 255 },
];

function getBlueprintColor(red, green, blue, alpha) {
  if (alpha < 16 || (red > 235 && green > 235 && blue > 230 && Math.max(red, green, blue) - Math.min(red, green, blue) < 24)) {
    return PLAN_COLORS[0];
  }

  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  const darkness = 1 - luminance;
  if (darkness < 0.16) return PLAN_COLORS[1];
  if (darkness < 0.3) return PLAN_COLORS[2];
  if (darkness < 0.46) return PLAN_COLORS[3];
  if (darkness < 0.62) return PLAN_COLORS[4];
  if (darkness < 0.8) return PLAN_COLORS[5];
  if (darkness < 0.92) return PLAN_COLORS[6];
  return PLAN_COLORS[7];
}

function isDarkPixel(data, index) {
  if (data[index + 3] < 16) return false;
  return 0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2] < 130;
}

function findMainPlanBounds(imageData) {
  const { width, height, data } = imageData;
  const pixelCount = width * height;
  const corners = [
    0,
    (width - 1) * 4,
    (height - 1) * width * 4,
    (pixelCount - 1) * 4,
  ];
  const averageCornerLuminance = corners.reduce((sum, index) => (
    sum + 0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2]
  ), 0) / corners.length;
  if (averageCornerLuminance < 180) return null;

  const visited = new Uint8Array(pixelCount);
  const stack = new Int32Array(pixelCount);
  let largestComponent = null;

  for (let start = 0; start < pixelCount; start += 1) {
    if (visited[start] || !isDarkPixel(data, start * 4)) continue;

    let stackSize = 1;
    let componentSize = 0;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    stack[0] = start;
    visited[start] = 1;

    while (stackSize > 0) {
      const pixel = stack[--stackSize];
      const x = pixel % width;
      const y = Math.floor(pixel / width);
      componentSize += 1;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);

      const neighbors = [
        x > 0 ? pixel - 1 : -1,
        x < width - 1 ? pixel + 1 : -1,
        y > 0 ? pixel - width : -1,
        y < height - 1 ? pixel + width : -1,
      ];
      neighbors.forEach((neighbor) => {
        if (neighbor >= 0 && !visited[neighbor] && isDarkPixel(data, neighbor * 4)) {
          visited[neighbor] = 1;
          stack[stackSize] = neighbor;
          stackSize += 1;
        }
      });
    }

    if (!largestComponent || componentSize > largestComponent.size) {
      largestComponent = { size: componentSize, minX, minY, maxX, maxY };
    }
  }

  if (
    !largestComponent ||
    largestComponent.size < pixelCount * 0.04 ||
    largestComponent.maxX - largestComponent.minX < width * 0.45 ||
    largestComponent.maxY - largestComponent.minY < height * 0.45
  ) {
    return null;
  }

  const padding = Math.max(2, Math.round(Math.min(width, height) * 0.008));
  const x = Math.max(0, largestComponent.minX - padding);
  const y = Math.max(0, largestComponent.minY - padding);
  const right = Math.min(width, largestComponent.maxX + padding + 1);
  const bottom = Math.min(height, largestComponent.maxY + padding + 1);
  return { x, y, width: right - x, height: bottom - y };
}

function cropImageData(imageData, bounds) {
  const { width, data } = imageData;
  const croppedData = new Uint8ClampedArray(bounds.width * bounds.height * 4);
  for (let row = 0; row < bounds.height; row += 1) {
    const sourceStart = ((bounds.y + row) * width + bounds.x) * 4;
    const sourceEnd = sourceStart + bounds.width * 4;
    croppedData.set(data.subarray(sourceStart, sourceEnd), row * bounds.width * 4);
  }
  return new ImageData(croppedData, bounds.width, bounds.height);
}

function findCenteredCaptionBounds(imageData) {
  const { width, height, data } = imageData;
  const left = Math.floor(width * 0.28);
  const right = Math.ceil(width * 0.72);
  const top = Math.floor(height * 0.72);
  const bottom = Math.floor(height * 0.94);
  const maxInkPerRow = (right - left) * 0.58;
  const bands = [];
  let bandStart = null;
  let lastInkRow = null;

  for (let y = top; y < bottom; y += 1) {
    let inkCount = 0;
    for (let x = left; x < right; x += 1) {
      if (isDarkPixel(data, (y * width + x) * 4)) inkCount += 1;
    }

    if (inkCount >= 2 && inkCount <= maxInkPerRow) {
      if (bandStart === null) bandStart = y;
      lastInkRow = y;
    } else if (bandStart !== null && y - lastInkRow > 2) {
      bands.push({ top: bandStart, bottom: lastInkRow });
      bandStart = null;
      lastInkRow = null;
    }
  }
  if (bandStart !== null) bands.push({ top: bandStart, bottom: lastInkRow });

  const textBands = bands.filter((band) => band.bottom - band.top >= 3 && band.bottom - band.top <= height * 0.07);
  for (let first = 0; first < textBands.length; first += 1) {
    for (let second = first + 1; second < textBands.length; second += 1) {
      const firstBand = textBands[first];
      const secondBand = textBands[second];
      if (secondBand.top - firstBand.bottom > height * 0.1) break;

      let minX = right;
      let maxX = left;
      for (let y = firstBand.top; y <= secondBand.bottom; y += 1) {
        for (let x = left; x < right; x += 1) {
          if (isDarkPixel(data, (y * width + x) * 4)) {
            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x);
          }
        }
      }

      if (maxX - minX < width * 0.12 || maxX - minX > width * 0.5) continue;
      const padding = Math.max(2, Math.round(width * 0.008));
      return {
        x: Math.max(0, minX - padding),
        y: Math.max(0, firstBand.top - padding),
        width: Math.min(width, maxX + padding + 1) - Math.max(0, minX - padding),
        height: Math.min(height, secondBand.bottom + padding + 1) - Math.max(0, firstBand.top - padding),
      };
    }
  }
  return null;
}

export async function vectorizeFloorPlan(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('The selected image could not be decoded.'));
      element.src = objectUrl;
    });

    const scale = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      throw new Error('Unable to prepare the room plan for vector conversion.');
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const planBounds = findMainPlanBounds(imageData);
    if (planBounds) {
      imageData = cropImageData(imageData, planBounds);
      const captionBounds = findCenteredCaptionBounds(imageData);
      if (captionBounds) {
        for (let y = captionBounds.y; y < captionBounds.y + captionBounds.height; y += 1) {
          for (let x = captionBounds.x; x < captionBounds.x + captionBounds.width; x += 1) {
            const index = (y * imageData.width + x) * 4;
            imageData.data[index] = PLAN_COLORS[0].r;
            imageData.data[index + 1] = PLAN_COLORS[0].g;
            imageData.data[index + 2] = PLAN_COLORS[0].b;
            imageData.data[index + 3] = 0;
          }
        }
      }
    }

    for (let index = 0; index < imageData.data.length; index += 4) {
      const color = getBlueprintColor(
        imageData.data[index],
        imageData.data[index + 1],
        imageData.data[index + 2],
        imageData.data[index + 3],
      );
      imageData.data[index] = color.r;
      imageData.data[index + 1] = color.g;
      imageData.data[index + 2] = color.b;
      imageData.data[index + 3] = color.a;
    }

    const svg = ImageTracer.imagedataToSVG(imageData, {
      pal: PLAN_COLORS,
      colorsampling: 0,
      colorquantcycles: 1,
      ltres: 1,
      qtres: 1,
      pathomit: 4,
      rightangleenhance: true,
      layering: 0,
      strokewidth: 0,
      linefilter: false,
      roundcoords: 1,
      viewbox: true,
      desc: false,
    });
    if (!svg.includes('opacity="1"')) {
      throw new Error('No visible room-plan details were found in this image.');
    }
    return svg;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
