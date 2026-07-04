/**
 * Shared utilities for the Color Merge Game.
 *
 * Centralizes repeated DOM-manipulation patterns so every call site
 * uses the same helpers instead of duplicating inline style logic.
 */

const MERGE_RECIPES = {
    red: { result: 'orange', className: 'orange' },
};

const PREVIEW_RESET_COLOR = 'transparent';
const MERGE_ANIMATION_MS = 1000;

function hideBlock(block) {
    block.style.display = 'none';
}

function hideBlocks(blocks) {
    blocks.forEach(hideBlock);
}

function setBlockColor(block, color) {
    block.style.backgroundColor = color;
}

function resetPreview(previewBlock) {
    setBlockColor(previewBlock, PREVIEW_RESET_COLOR);
}

function createBlock(color, className) {
    const block = document.createElement('div');
    block.className = 'block ' + className;
    setBlockColor(block, color);
    return block;
}

function appendBlockToGameArea(block) {
    document.getElementById('game-area').appendChild(block);
}
