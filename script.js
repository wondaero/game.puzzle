class SlidePuzzle {
    constructor(size = 4) {
        this.size = size;
        this.tiles = [];
        this.emptyIndex = 0;
        this.moves = 0;
        this.time = 0;
        this.timer = null;
        this.isGameStarted = false;
        this.isShuffling = false;
        this.uploadedImage = null;
        this.imageMode = false;
        this.originalImage = null;
        this.cropData = null;
        this.borderRadius = 10;
        this.gap = 5;

        this.puzzleBoard = document.getElementById('puzzle-board');
        this.movesDisplay = document.getElementById('moves');
        this.timerDisplay = document.getElementById('timer');
        this.sizeSelect = document.getElementById('size');
        this.sizeValue = document.getElementById('sizeValue');
        this.sizeValue2 = document.getElementById('sizeValue2');
        this.borderRadiusInput = document.getElementById('borderRadius');
        this.borderRadiusValue = document.getElementById('borderRadiusValue');
        this.gapInput = document.getElementById('gap');
        this.gapValue = document.getElementById('gapValue');
        this.shuffleBtn = document.getElementById('shuffle');
        this.winMessage = document.getElementById('winMessage');
        this.playAgainBtn = document.getElementById('playAgain');
        this.imageUpload = document.getElementById('imageUpload');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.modeToggle = document.getElementById('modeToggle');
        this.removeImageBtn = document.getElementById('removeImage');

        this.cropModal = document.getElementById('cropModal');
        this.cropImage = document.getElementById('cropImage');
        this.cropBox = document.getElementById('cropBox');
        this.cropConfirm = document.getElementById('cropConfirm');
        this.cropCancel = document.getElementById('cropCancel');

        this.initEventListeners();
        this.initCropHandlers();
        this.initGame();
    }

    initEventListeners() {
        this.sizeSelect.addEventListener('input', () => {
            this.size = parseInt(this.sizeSelect.value);
            this.sizeValue.textContent = this.size;
            this.sizeValue2.textContent = this.size;
            this.initGame();
        });

        this.borderRadiusInput.addEventListener('input', () => {
            this.borderRadius = parseInt(this.borderRadiusInput.value);
            this.borderRadiusValue.textContent = this.borderRadius;
            this.renderBoard(false);
        });

        this.gapInput.addEventListener('input', () => {
            this.gap = parseInt(this.gapInput.value);
            this.gapValue.textContent = this.gap;
            this.renderBoard(false);
        });

        this.shuffleBtn.addEventListener('click', () => {
            this.shuffleTiles();
        });

        this.playAgainBtn.addEventListener('click', () => {
            this.hideWinMessage();
            this.initGame();
        });

        this.uploadBtn.addEventListener('click', () => {
            this.imageUpload.click();
        });

        this.imageUpload.addEventListener('change', (e) => {
            this.handleImageUpload(e);
        });

        this.modeToggle.addEventListener('click', () => {
            this.toggleMode();
        });

        this.removeImageBtn.addEventListener('click', () => {
            this.removeImage();
        });
    }

    initGame() {
        this.stopTimer();
        this.moves = 0;
        this.time = 0;
        this.isGameStarted = false;
        this.updateMoves();
        this.updateTimer();

        this.tiles = [];
        for (let i = 0; i < this.size * this.size; i++) {
            this.tiles.push(i);
        }
        this.emptyIndex = this.size * this.size - 1;

        this.shuffleTiles();
    }

    renderBoard(animate = true) {
        const tileSize = this.calculateTileSize();
        const boardSize = this.size * tileSize + (this.size - 1) * this.gap;

        this.puzzleBoard.style.width = `${boardSize}px`;
        this.puzzleBoard.style.height = `${boardSize}px`;

        if (!animate || this.puzzleBoard.children.length === 0) {
            this.puzzleBoard.innerHTML = '';

            for (let i = 0; i < this.tiles.length; i++) {
                const tile = document.createElement('div');
                tile.classList.add('tile');
                tile.dataset.value = this.tiles[i];

                const row = Math.floor(i / this.size);
                const col = i % this.size;
                const left = col * (tileSize + this.gap);
                const top = row * (tileSize + this.gap);

                tile.style.width = `${tileSize}px`;
                tile.style.height = `${tileSize}px`;
                tile.style.left = `${left}px`;
                tile.style.top = `${top}px`;
                tile.style.borderRadius = `${this.borderRadius}px`;

                if (this.tiles[i] === this.size * this.size - 1) {
                    tile.classList.add('empty');
                } else {
                    if (this.imageMode && this.uploadedImage) {
                        tile.classList.add('image-mode');
                        const bgStyle = this.getTileBackgroundStyle(this.tiles[i]);
                        tile.style.backgroundImage = bgStyle.backgroundImage;
                        tile.style.backgroundSize = bgStyle.backgroundSize;
                        tile.style.backgroundPosition = bgStyle.backgroundPosition;
                    } else {
                        tile.classList.remove('image-mode');
                        tile.textContent = this.tiles[i] + 1;
                        tile.style.fontSize = this.calculateFontSize() + 'px';
                        tile.style.backgroundImage = '';
                    }
                }

                tile.addEventListener('click', () => {
                    const currentIndex = this.tiles.indexOf(parseInt(tile.dataset.value));
                    this.moveTile(currentIndex);
                });

                this.puzzleBoard.appendChild(tile);
            }
        } else {
            for (let i = 0; i < this.tiles.length; i++) {
                const value = this.tiles[i];
                const tile = Array.from(this.puzzleBoard.children).find(
                    t => parseInt(t.dataset.value) === value
                );

                if (!tile) continue;

                const row = Math.floor(i / this.size);
                const col = i % this.size;
                const left = col * (tileSize + this.gap);
                const top = row * (tileSize + this.gap);

                tile.style.width = `${tileSize}px`;
                tile.style.height = `${tileSize}px`;
                tile.style.left = `${left}px`;
                tile.style.top = `${top}px`;
                tile.style.borderRadius = `${this.borderRadius}px`;

                if (value === this.size * this.size - 1) {
                    tile.classList.add('empty');
                    tile.style.backgroundImage = '';
                } else {
                    tile.classList.remove('empty');
                    if (this.imageMode && this.uploadedImage) {
                        tile.classList.add('image-mode');
                        const bgStyle = this.getTileBackgroundStyle(value);
                        tile.style.backgroundImage = bgStyle.backgroundImage;
                        tile.style.backgroundSize = bgStyle.backgroundSize;
                        tile.style.backgroundPosition = bgStyle.backgroundPosition;
                        tile.textContent = '';
                    } else {
                        tile.classList.remove('image-mode');
                        tile.textContent = value + 1;
                        tile.style.fontSize = this.calculateFontSize() + 'px';
                        tile.style.backgroundImage = '';
                    }
                }
            }
        }
    }

    calculateTileSize() {
        const isMobile = window.innerWidth <= 768;
        const padding = isMobile ? 40 : 100;
        const maxWidth = Math.min(700, window.innerWidth - padding);
        const boardPadding = 20;
        const tileSize = Math.floor((maxWidth - (this.size - 1) * this.gap - boardPadding) / this.size);

        if (isMobile) {
            return Math.max(25, Math.min(tileSize, 80));
        }
        return Math.max(30, Math.min(tileSize, 100));
    }

    calculateFontSize() {
        const tileSize = this.calculateTileSize();
        const isMobile = window.innerWidth <= 768;

        if (isMobile) {
            return Math.max(10, Math.min(tileSize * 0.35, 24));
        }
        return Math.max(12, Math.min(tileSize * 0.4, 32));
    }

    async shuffleTiles() {
        if (this.isShuffling) return;

        this.isShuffling = true;
        this.shuffleBtn.disabled = true;
        this.sizeSelect.disabled = true;

        this.stopTimer();
        this.moves = 0;
        this.time = 0;
        this.isGameStarted = false;
        this.updateMoves();
        this.updateTimer();

        this.renderBoard(false);

        const tiles = Array.from(this.puzzleBoard.children);
        tiles.forEach(tile => tile.classList.add('shuffling'));

        const shuffleCount = Math.max(100, this.size * 15);
        let lastMovedIndex = -1;

        for (let i = 0; i < shuffleCount; i++) {
            const movableTiles = this.getMovableTiles();

            // 이전에 움직인 타일을 다시 움직이지 않도록 필터링
            const availableTiles = lastMovedIndex !== -1
                ? movableTiles.filter(index => index !== lastMovedIndex)
                : movableTiles;

            // 필터링 후 선택 가능한 타일이 없으면 모든 타일 중에서 선택
            const tilesToChooseFrom = availableTiles.length > 0 ? availableTiles : movableTiles;

            const randomIndex = tilesToChooseFrom[Math.floor(Math.random() * tilesToChooseFrom.length)];
            lastMovedIndex = this.emptyIndex;
            this.swapTiles(randomIndex, this.emptyIndex);
            this.renderBoard(true);
            await new Promise(resolve => setTimeout(resolve, 0));
        }

        tiles.forEach(tile => tile.classList.remove('shuffling'));

        if (this.isSolved()) {
            await this.shuffleTiles();
        }

        this.shuffleBtn.disabled = false;
        this.sizeSelect.disabled = false;
        this.isShuffling = false;
    }

    getMovableTiles() {
        const movable = [];
        const emptyRow = Math.floor(this.emptyIndex / this.size);
        const emptyCol = this.emptyIndex % this.size;

        if (emptyRow > 0) movable.push(this.emptyIndex - this.size);
        if (emptyRow < this.size - 1) movable.push(this.emptyIndex + this.size);
        if (emptyCol > 0) movable.push(this.emptyIndex - 1);
        if (emptyCol < this.size - 1) movable.push(this.emptyIndex + 1);

        return movable;
    }

    moveTile(index) {
        if (this.getMovableTiles().includes(index)) {
            if (!this.isGameStarted) {
                this.startTimer();
                this.isGameStarted = true;
            }

            this.swapTiles(index, this.emptyIndex);
            this.moves++;
            this.updateMoves();
            this.renderBoard();

            if (this.isSolved()) {
                this.stopTimer();
                this.showWinMessage();
            }
        }
    }

    swapTiles(index1, index2) {
        const temp = this.tiles[index1];
        this.tiles[index1] = this.tiles[index2];
        this.tiles[index2] = temp;

        if (this.tiles[index1] === this.size * this.size - 1) {
            this.emptyIndex = index1;
        } else {
            this.emptyIndex = index2;
        }
    }

    isSolved() {
        for (let i = 0; i < this.tiles.length; i++) {
            if (this.tiles[i] !== i) {
                return false;
            }
        }
        return true;
    }

    startTimer() {
        this.timer = setInterval(() => {
            this.time++;
            this.updateTimer();
        }, 1000);
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    updateMoves() {
        this.movesDisplay.textContent = this.moves;
    }

    updateTimer() {
        const minutes = Math.floor(this.time / 60);
        const seconds = this.time % 60;
        this.timerDisplay.textContent =
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    showWinMessage() {
        this.winMessage.classList.remove('hidden');
        document.getElementById('finalMoves').textContent = this.moves;
        document.getElementById('finalTime').textContent = this.timerDisplay.textContent;
    }

    hideWinMessage() {
        this.winMessage.classList.add('hidden');
    }

    handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                this.originalImage = img;
                this.showCropModal(img);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    showCropModal(img) {
        this.cropImage.src = img.src;
        this.cropModal.classList.remove('hidden');

        setTimeout(() => {
            const imgRect = this.cropImage.getBoundingClientRect();
            const wrapperRect = this.cropImage.parentElement.getBoundingClientRect();

            const size = Math.min(imgRect.width, imgRect.height) * 0.8;
            const left = (imgRect.width - size) / 2;
            const top = (imgRect.height - size) / 2;

            this.cropBox.style.left = left + 'px';
            this.cropBox.style.top = top + 'px';
            this.cropBox.style.width = size + 'px';
            this.cropBox.style.height = size + 'px';
        }, 100);
    }

    hideCropModal() {
        this.cropModal.classList.add('hidden');
    }

    toggleMode() {
        if (!this.uploadedImage) return;

        this.imageMode = !this.imageMode;
        this.modeToggle.textContent = this.imageMode ? '이미지 모드' : '숫자 모드';
        this.renderBoard(false);
    }

    removeImage() {
        this.uploadedImage = null;
        this.imageMode = false;
        this.modeToggle.textContent = '숫자 모드';
        this.removeImageBtn.classList.add('hidden');
        this.imageUpload.value = '';
        this.initGame();
    }

    getTileBackgroundStyle(value) {
        if (!this.uploadedImage || !this.imageMode) return {};

        const tileSize = this.calculateTileSize();
        const row = Math.floor(value / this.size);
        const col = value % this.size;

        const bgSize = `${tileSize * this.size}px ${tileSize * this.size}px`;
        const bgPosition = `-${col * tileSize}px -${row * tileSize}px`;

        return {
            backgroundImage: `url(${this.uploadedImage.src})`,
            backgroundSize: bgSize,
            backgroundPosition: bgPosition
        };
    }

    initCropHandlers() {
        this.cropConfirm.addEventListener('click', () => {
            this.applyCrop();
        });

        this.cropCancel.addEventListener('click', () => {
            this.hideCropModal();
            this.imageUpload.value = '';
        });

        let isDragging = false;
        let isResizing = false;
        let resizeHandle = null;
        let startX, startY, startLeft, startTop, startWidth, startHeight;

        this.cropBox.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('crop-handle')) {
                isResizing = true;
                resizeHandle = e.target;
            } else if (e.target === this.cropBox) {
                isDragging = true;
            }

            const rect = this.cropBox.getBoundingClientRect();
            const imgRect = this.cropImage.getBoundingClientRect();

            startX = e.clientX;
            startY = e.clientY;
            startLeft = rect.left - imgRect.left;
            startTop = rect.top - imgRect.top;
            startWidth = rect.width;
            startHeight = rect.height;

            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging && !isResizing) return;

            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            const imgRect = this.cropImage.getBoundingClientRect();

            if (isDragging) {
                let newLeft = startLeft + deltaX;
                let newTop = startTop + deltaY;

                newLeft = Math.max(0, Math.min(newLeft, imgRect.width - startWidth));
                newTop = Math.max(0, Math.min(newTop, imgRect.height - startHeight));

                this.cropBox.style.left = newLeft + 'px';
                this.cropBox.style.top = newTop + 'px';
            } else if (isResizing) {
                this.handleResize(resizeHandle, deltaX, deltaY, startLeft, startTop, startWidth, startHeight, imgRect);
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            isResizing = false;
            resizeHandle = null;
        });

        this.cropBox.addEventListener('touchstart', (e) => {
            const touch = e.touches[0];
            if (e.target.classList.contains('crop-handle')) {
                isResizing = true;
                resizeHandle = e.target;
            } else if (e.target === this.cropBox) {
                isDragging = true;
            }

            const rect = this.cropBox.getBoundingClientRect();
            const imgRect = this.cropImage.getBoundingClientRect();

            startX = touch.clientX;
            startY = touch.clientY;
            startLeft = rect.left - imgRect.left;
            startTop = rect.top - imgRect.top;
            startWidth = rect.width;
            startHeight = rect.height;

            e.preventDefault();
        });

        document.addEventListener('touchmove', (e) => {
            if (!isDragging && !isResizing) return;

            const touch = e.touches[0];
            const deltaX = touch.clientX - startX;
            const deltaY = touch.clientY - startY;
            const imgRect = this.cropImage.getBoundingClientRect();

            if (isDragging) {
                let newLeft = startLeft + deltaX;
                let newTop = startTop + deltaY;

                newLeft = Math.max(0, Math.min(newLeft, imgRect.width - startWidth));
                newTop = Math.max(0, Math.min(newTop, imgRect.height - startHeight));

                this.cropBox.style.left = newLeft + 'px';
                this.cropBox.style.top = newTop + 'px';
            } else if (isResizing) {
                this.handleResize(resizeHandle, deltaX, deltaY, startLeft, startTop, startWidth, startHeight, imgRect);
            }

            e.preventDefault();
        });

        document.addEventListener('touchend', () => {
            isDragging = false;
            isResizing = false;
            resizeHandle = null;
        });
    }

    handleResize(handle, deltaX, deltaY, startLeft, startTop, startWidth, startHeight, imgRect) {
        let newLeft = startLeft;
        let newTop = startTop;
        let newWidth = startWidth;
        let newHeight = startHeight;

        const handleClass = Array.from(handle.classList).find(c =>
            ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'top', 'bottom', 'left', 'right'].includes(c)
        );

        switch (handleClass) {
            case 'top-left':
                const delta1 = Math.min(deltaX, deltaY);
                newLeft = startLeft + delta1;
                newTop = startTop + delta1;
                newWidth = startWidth - delta1;
                newHeight = startHeight - delta1;
                break;
            case 'top-right':
                const delta2 = Math.max(deltaX, -deltaY);
                newTop = startTop - delta2;
                newWidth = startWidth + delta2;
                newHeight = startHeight + delta2;
                break;
            case 'bottom-left':
                const delta3 = Math.max(-deltaX, deltaY);
                newLeft = startLeft - delta3;
                newWidth = startWidth + delta3;
                newHeight = startHeight + delta3;
                break;
            case 'bottom-right':
                const delta4 = Math.max(deltaX, deltaY);
                newWidth = startWidth + delta4;
                newHeight = startHeight + delta4;
                break;
            case 'top':
                newTop = startTop + deltaY;
                newHeight = startHeight - deltaY;
                newWidth = newHeight;
                newLeft = startLeft + (startWidth - newWidth) / 2;
                break;
            case 'bottom':
                newHeight = startHeight + deltaY;
                newWidth = newHeight;
                newLeft = startLeft + (startWidth - newWidth) / 2;
                break;
            case 'left':
                newLeft = startLeft + deltaX;
                newWidth = startWidth - deltaX;
                newHeight = newWidth;
                newTop = startTop + (startHeight - newHeight) / 2;
                break;
            case 'right':
                newWidth = startWidth + deltaX;
                newHeight = newWidth;
                newTop = startTop + (startHeight - newHeight) / 2;
                break;
        }

        const minSize = 50;
        const size = Math.max(minSize, Math.min(newWidth, newHeight));
        newWidth = size;
        newHeight = size;

        newLeft = Math.max(0, Math.min(newLeft, imgRect.width - newWidth));
        newTop = Math.max(0, Math.min(newTop, imgRect.height - newHeight));

        if (newLeft + newWidth > imgRect.width) {
            newWidth = imgRect.width - newLeft;
            newHeight = newWidth;
        }
        if (newTop + newHeight > imgRect.height) {
            newHeight = imgRect.height - newTop;
            newWidth = newHeight;
        }

        this.cropBox.style.left = newLeft + 'px';
        this.cropBox.style.top = newTop + 'px';
        this.cropBox.style.width = newWidth + 'px';
        this.cropBox.style.height = newHeight + 'px';
    }

    applyCrop() {
        const imgRect = this.cropImage.getBoundingClientRect();
        const boxRect = this.cropBox.getBoundingClientRect();

        const scaleX = this.originalImage.naturalWidth / imgRect.width;
        const scaleY = this.originalImage.naturalHeight / imgRect.height;

        const cropX = (boxRect.left - imgRect.left) * scaleX;
        const cropY = (boxRect.top - imgRect.top) * scaleY;
        const cropWidth = boxRect.width * scaleX;
        const cropHeight = boxRect.height * scaleY;

        const canvas = document.createElement('canvas');
        canvas.width = cropWidth;
        canvas.height = cropHeight;
        const ctx = canvas.getContext('2d');

        ctx.drawImage(
            this.originalImage,
            cropX, cropY, cropWidth, cropHeight,
            0, 0, cropWidth, cropHeight
        );

        canvas.toBlob((blob) => {
            const croppedImg = new Image();
            croppedImg.onload = () => {
                this.uploadedImage = croppedImg;
                this.imageMode = true;
                this.modeToggle.textContent = '이미지 모드';
                this.removeImageBtn.classList.remove('hidden');
                this.hideCropModal();
                this.initGame();
            };
            croppedImg.src = URL.createObjectURL(blob);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SlidePuzzle(4);
});

window.addEventListener('resize', () => {
    const event = new Event('change');
    document.getElementById('size').dispatchEvent(event);
});
