let redBlocks = document.querySelectorAll('.red');
const mergeBtn = document.getElementById('merge-btn');
const preview = document.querySelector('.preview');

mergeBtn.addEventListener('click', () => {
    if (redBlocks.length < 2) {
        alert('You need at least 2 red blocks to merge!');
        return;
    }

    const recipe = MERGE_RECIPES['red'];

    hideBlocks([redBlocks[0], redBlocks[1]]);
    setBlockColor(preview, recipe.result);
    preview.style.opacity = 1;

    setTimeout(() => {
        const newBlock = createBlock(recipe.result, recipe.className);
        appendBlockToGameArea(newBlock);
        resetPreview(preview);
    }, MERGE_ANIMATION_MS);

    redBlocks = document.querySelectorAll('.red');
});
