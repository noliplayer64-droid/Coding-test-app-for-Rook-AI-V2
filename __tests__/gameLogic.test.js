var gameLogic = require('../gameLogic');

var getMergeKey = gameLogic.getMergeKey;
var getMergedColor = gameLogic.getMergedColor;
var canMerge = gameLogic.canMerge;
var findMergeableBlocks = gameLogic.findMergeableBlocks;
var performMerge = gameLogic.performMerge;
var createBlock = gameLogic.createBlock;
var getInitialBlocks = gameLogic.getInitialBlocks;
var COLOR_MERGE_MAP = gameLogic.COLOR_MERGE_MAP;

describe('gameLogic', function () {
    describe('COLOR_MERGE_MAP', function () {
        it('should contain the expected color combinations', function () {
            expect(COLOR_MERGE_MAP['red+red']).toBe('orange');
            expect(COLOR_MERGE_MAP['orange+orange']).toBe('yellow');
            expect(COLOR_MERGE_MAP['yellow+yellow']).toBe('green');
            expect(COLOR_MERGE_MAP['green+green']).toBe('blue');
            expect(COLOR_MERGE_MAP['blue+blue']).toBe('indigo');
            expect(COLOR_MERGE_MAP['indigo+indigo']).toBe('violet');
        });

        it('should have exactly 6 merge entries', function () {
            expect(Object.keys(COLOR_MERGE_MAP).length).toBe(6);
        });
    });

    describe('getMergeKey', function () {
        it('should return a sorted key for two colors', function () {
            expect(getMergeKey('red', 'red')).toBe('red+red');
        });

        it('should sort colors alphabetically', function () {
            expect(getMergeKey('red', 'blue')).toBe('blue+red');
            expect(getMergeKey('blue', 'red')).toBe('blue+red');
        });

        it('should produce the same key regardless of argument order', function () {
            expect(getMergeKey('orange', 'green')).toBe(getMergeKey('green', 'orange'));
        });
    });

    describe('getMergedColor', function () {
        it('should return orange when merging two reds', function () {
            expect(getMergedColor('red', 'red')).toBe('orange');
        });

        it('should return yellow when merging two oranges', function () {
            expect(getMergedColor('orange', 'orange')).toBe('yellow');
        });

        it('should return green when merging two yellows', function () {
            expect(getMergedColor('yellow', 'yellow')).toBe('green');
        });

        it('should return blue when merging two greens', function () {
            expect(getMergedColor('green', 'green')).toBe('blue');
        });

        it('should return indigo when merging two blues', function () {
            expect(getMergedColor('blue', 'blue')).toBe('indigo');
        });

        it('should return violet when merging two indigos', function () {
            expect(getMergedColor('indigo', 'indigo')).toBe('violet');
        });

        it('should return null for non-matching colors', function () {
            expect(getMergedColor('red', 'blue')).toBeNull();
        });

        it('should return null for unknown colors', function () {
            expect(getMergedColor('pink', 'pink')).toBeNull();
        });

        it('should return null for violet (max level)', function () {
            expect(getMergedColor('violet', 'violet')).toBeNull();
        });
    });

    describe('canMerge', function () {
        it('should return true for 2 or more blocks', function () {
            expect(canMerge([{}, {}])).toBe(true);
            expect(canMerge([{}, {}, {}])).toBe(true);
        });

        it('should return false for fewer than 2 blocks', function () {
            expect(canMerge([])).toBe(false);
            expect(canMerge([{}])).toBe(false);
        });

        it('should return false for non-array input', function () {
            expect(canMerge(null)).toBe(false);
            expect(canMerge(undefined)).toBe(false);
            expect(canMerge('string')).toBe(false);
            expect(canMerge(42)).toBe(false);
        });
    });

    describe('findMergeableBlocks', function () {
        it('should find a pair of same-colored blocks', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'red' },
            ];
            var result = findMergeableBlocks(blocks);
            expect(result).not.toBeNull();
            expect(result.color).toBe('red');
            expect(result.blocks.length).toBe(2);
        });

        it('should return null when no matching pair exists', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'blue' },
            ];
            var result = findMergeableBlocks(blocks);
            expect(result).toBeNull();
        });

        it('should return null for an empty array', function () {
            expect(findMergeableBlocks([])).toBeNull();
        });

        it('should find the first available pair when multiple colors match', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'red' },
                { id: '3', color: 'blue' },
                { id: '4', color: 'blue' },
            ];
            var result = findMergeableBlocks(blocks);
            expect(result).not.toBeNull();
            expect(result.blocks.length).toBe(2);
        });

        it('should only return 2 blocks even if more of the same color exist', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'red' },
                { id: '3', color: 'red' },
            ];
            var result = findMergeableBlocks(blocks);
            expect(result.blocks.length).toBe(2);
        });
    });

    describe('performMerge', function () {
        it('should successfully merge two red blocks into orange', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'red' },
            ];
            var result = performMerge(blocks);
            expect(result.success).toBe(true);
            expect(result.newBlock.color).toBe('orange');
            expect(result.blocks.length).toBe(1);
            expect(result.blocks[0].color).toBe('orange');
        });

        it('should fail when fewer than 2 blocks', function () {
            var result = performMerge([{ id: '1', color: 'red' }]);
            expect(result.success).toBe(false);
            expect(result.error).toBe('Need at least 2 blocks to merge');
        });

        it('should fail when no matching color pair', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'blue' },
            ];
            var result = performMerge(blocks);
            expect(result.success).toBe(false);
            expect(result.error).toBe('No matching color pair found');
        });

        it('should fail when color cannot be merged further (violet)', function () {
            var blocks = [
                { id: '1', color: 'violet' },
                { id: '2', color: 'violet' },
            ];
            var result = performMerge(blocks);
            expect(result.success).toBe(false);
            expect(result.error).toBe('Cannot merge this color further');
        });

        it('should preserve non-merged blocks', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'red' },
                { id: '3', color: 'blue' },
            ];
            var result = performMerge(blocks);
            expect(result.success).toBe(true);
            expect(result.blocks.length).toBe(2);
            var colors = result.blocks.map(function (b) { return b.color; }).sort();
            expect(colors).toEqual(['blue', 'orange']);
        });

        it('should generate a new block with a unique id', function () {
            var blocks = [
                { id: '1', color: 'red' },
                { id: '2', color: 'red' },
            ];
            var result = performMerge(blocks);
            expect(result.newBlock.id).toMatch(/^block-/);
            expect(result.newBlock.id).not.toBe('1');
            expect(result.newBlock.id).not.toBe('2');
        });

        it('should handle chained merges (orange -> yellow)', function () {
            var blocks = [
                { id: '1', color: 'orange' },
                { id: '2', color: 'orange' },
            ];
            var result = performMerge(blocks);
            expect(result.success).toBe(true);
            expect(result.newBlock.color).toBe('yellow');
        });

        it('should fail with non-array input', function () {
            var result = performMerge(null);
            expect(result.success).toBe(false);
        });
    });

    describe('createBlock', function () {
        it('should create a block with specified color and id', function () {
            var block = createBlock('red', 'test-1');
            expect(block.color).toBe('red');
            expect(block.id).toBe('test-1');
        });

        it('should auto-generate an id when none provided', function () {
            var block = createBlock('blue');
            expect(block.color).toBe('blue');
            expect(block.id).toMatch(/^block-/);
        });
    });

    describe('getInitialBlocks', function () {
        it('should return exactly 2 red blocks', function () {
            var blocks = getInitialBlocks();
            expect(blocks.length).toBe(2);
            expect(blocks[0].color).toBe('red');
            expect(blocks[1].color).toBe('red');
        });

        it('should return blocks with distinct ids', function () {
            var blocks = getInitialBlocks();
            expect(blocks[0].id).not.toBe(blocks[1].id);
        });
    });
});
