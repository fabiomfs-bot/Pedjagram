
export const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

export const cropImage = (imageUrl: string, aspectRatio: string): Promise<string> => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Failed to get canvas context'));
        
        let sourceX, sourceY, sourceWidth, sourceHeight;
        const originalWidth = img.width;
        const originalHeight = img.height;
        const originalAspectRatio = originalWidth / originalHeight;

        const [targetW, targetH] = aspectRatio.split(':').map(Number);
        const targetAspectRatio = targetW / targetH;

        if (originalAspectRatio > targetAspectRatio) {
            sourceHeight = originalHeight;
            sourceWidth = originalHeight * targetAspectRatio;
            sourceX = (originalWidth - sourceWidth) / 2;
            sourceY = 0;
        } else {
            sourceWidth = originalWidth;
            sourceHeight = originalWidth / targetAspectRatio;
            sourceY = (originalHeight - sourceHeight) / 2;
            sourceX = 0;
        }

        canvas.width = sourceWidth;
        canvas.height = sourceHeight;

        ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
        resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (err) => reject(err);
});

export const triggerDownload = async (href: string, fileName: string): Promise<void> => {
    const link = document.createElement('a');
    link.href = href;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const createAlbumGrid = (images: { url: string, label: string }[], ratio: string, shouldAddLabel: boolean): Promise<string> => new Promise(async (resolve, reject) => {
    try {
        const imageElements: HTMLImageElement[] = await Promise.all(
            // FIX: Explicitly type the Promise to ensure Promise.all returns HTMLImageElement[].
            images.map(imgData => new Promise<HTMLImageElement>((resolveImg, rejectImg) => {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.src = imgData.url;
                img.onload = async () => {
                    const croppedUrl = await cropImage(imgData.url, ratio);
                    const finalImg = new Image();
                    finalImg.crossOrigin = "anonymous";
                    finalImg.src = croppedUrl;
                    finalImg.onload = () => {
                        if (shouldAddLabel) {
                            const canvas = document.createElement('canvas');
                            const ctx = canvas.getContext('2d');
                            if (!ctx) return rejectImg(new Error('Failed to get canvas context'));

                            const bottomPadding = finalImg.width * 0.14;
                            canvas.width = finalImg.width;
                            canvas.height = finalImg.height + bottomPadding;
                            
                            ctx.drawImage(finalImg, 0, 0);

                            const labelFontSize = Math.max(24, Math.floor(finalImg.width * 0.08));
                            ctx.font = `700 ${labelFontSize}px Caveat, cursive`;
                            ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
                            ctx.textAlign = 'center';
                            ctx.textBaseline = 'middle';
                            ctx.fillText(imgData.label, canvas.width / 2, finalImg.height + bottomPadding / 2);

                            const labeledImage = new Image();
                            labeledImage.crossOrigin = "anonymous";
                            labeledImage.src = canvas.toDataURL('image/png');
                            labeledImage.onload = () => resolveImg(labeledImage);
                            labeledImage.onerror = rejectImg;
                        } else {
                            resolveImg(finalImg);
                        }
                    };
                    finalImg.onerror = rejectImg;
                };
                img.onerror = rejectImg;
            }))
        );

        if (imageElements.length === 0) throw new Error("No images to create an album.");
            
        const stitchCanvas = document.createElement('canvas');
        const stitchCtx = stitchCanvas.getContext('2d');
        if (!stitchCtx) return reject(new Error('Failed to get stitch canvas context'));

        const cols = imageElements.length > 4 ? 3 : 2;
        const rows = Math.ceil(imageElements.length / cols);
        const imageWidth = imageElements[0].width;
        const imageHeight = imageElements[0].height;
        const padding = Math.floor(imageWidth * 0.05);

        stitchCanvas.width = (cols * imageWidth) + ((cols + 1) * padding);
        stitchCanvas.height = (rows * imageHeight) + ((rows + 1) * padding);
            
        stitchCtx.fillStyle = '#FFFFFF';
        stitchCtx.fillRect(0, 0, stitchCanvas.width, stitchCanvas.height);

        imageElements.forEach((img, index) => {
            const row = Math.floor(index / cols);
            const col = index % cols;
            stitchCtx.drawImage(img, padding + col * (imageWidth + padding), padding + row * (imageHeight + padding), imageWidth, imageHeight);
        });
            
        resolve(stitchCanvas.toDataURL('image/png'));

    } catch(err) {
        reject(err);
    }
});
