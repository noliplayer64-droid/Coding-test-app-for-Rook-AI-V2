const COLOR_MERGE_MAP = {
    'red+red': 'orange',
    'orange+orange': 'yellow',
    'yellow+yellow': 'green',
    'green+green': 'blue',
    'blue+blue': 'indigo',
    'indigo+indigo': 'violet',
};

function getMergeKey(colorA, colorB) {
    return [colorA, colorB].sort().join('+');
}

function getMergedColor(colorA, colorB) {
    const key = getMergeKey(colorA, colorB);
    return COLOR_MERGE_MAP[key] || null;
}

function canMerge(blocks) {
    return Array.isArray(blocks) && blocks.length >= 2;
}

function findMergeableBlocks(blocks) {
    const colorGroups = {};
    for (const block of blocks) {
        const color = block.color;
        if (!colorGroups[color]) {
            colorGroups[color] = [];
        }
        colorGroups[color].push(block);
    }

    for (const color of Object.keys(colorGroups)) {
        if (colorGroups[color].length >= 2) {
            return { color, blocks: colorGroups[color].slice(0, 2) };
        }
    }
    return null;
}

function performMerge(blocks) {
    if (!canMerge(blocks)) {
        return { success: false, error: 'Need at least 2 blocks to merge' };
    }

    const mergeable = findMergeableBlocks(blocks);
    if (!mergeable) {
        return { success: false, error: 'No matching color pair found' };
    }

    const mergedColor = getMergedColor(mergeable.color, mergeable.color);
    if (!mergedColor) {
        return { success: false, error: 'Cannot merge this color further' };
    }

    const idsToRemove = new Set(mergeable.blocks.map(function (b) { return b.id; }));
    var remaining = blocks.filter(function (b) { return !idsToRemove.has(b.id); });
    var newId = 'block-' + Date.now();
    remaining.push({ id: newId, color: mergedColor });

    return { success: true, blocks: remaining, newBlock: { id: newId, color: mergedColor } };
}

function createBlock(color, id) {
    return { id: id || 'block-' + Date.now(), color: color };
}

function getInitialBlocks() {
    return [
        createBlock('red', 'block-1'),
        createBlock('red', 'block-2'),
    ];
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        COLOR_MERGE_MAP: COLOR_MERGE_MAP,
        getMergeKey: getMergeKey,
        getMergedColor: getMergedColor,
        canMerge: canMerge,
        findMergeableBlocks: findMergeableBlocks,
        performMerge: performMerge,
        createBlock: createBlock,
        getInitialBlocks: getInitialBlocks,
    };
}
