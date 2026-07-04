/**
 * @jest-environment jsdom
 */

var DomController = require('../domController');
var gameLogic = require('../gameLogic');

function setupDOM() {
    document.body.innerHTML =
        '<div id="game-area">' +
        '  <div class="block red"></div>' +
        '  <div class="block red"></div>' +
        '  <div class="block preview"></div>' +
        '</div>' +
        '<button id="merge-btn">Merge Blocks</button>';
}

describe('DomController', function () {
    beforeEach(function () {
        setupDOM();
        jest.useFakeTimers();
    });

    afterEach(function () {
        jest.useRealTimers();
    });

    describe('constructor', function () {
        it('should create a controller with document and gameLogic references', function () {
            var controller = new DomController(document, gameLogic);
            expect(controller.document).toBe(document);
            expect(controller.gameLogic).toBe(gameLogic);
            expect(controller.blocks).toEqual([]);
        });
    });

    describe('init', function () {
        it('should set gameArea and preview references', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            expect(controller.gameArea).toBe(document.getElementById('game-area'));
            expect(controller.preview).toBe(document.querySelector('.preview'));
        });

        it('should initialize blocks from gameLogic', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            expect(controller.blocks.length).toBe(2);
            expect(controller.blocks[0].color).toBe('red');
            expect(controller.blocks[1].color).toBe('red');
        });
    });

    describe('renderBlocks', function () {
        it('should render block elements into the game area', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.renderBlocks();

            var renderedBlocks = document.querySelectorAll('.block:not(.preview)');
            expect(renderedBlocks.length).toBe(2);
        });

        it('should set backgroundColor on rendered blocks', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.renderBlocks();

            var renderedBlocks = document.querySelectorAll('.block:not(.preview)');
            expect(renderedBlocks[0].style.backgroundColor).toBe('red');
            expect(renderedBlocks[1].style.backgroundColor).toBe('red');
        });

        it('should set data-id attribute on each block element', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.renderBlocks();

            var renderedBlocks = document.querySelectorAll('.block:not(.preview)');
            expect(renderedBlocks[0].getAttribute('data-id')).toBe('block-1');
            expect(renderedBlocks[1].getAttribute('data-id')).toBe('block-2');
        });

        it('should clear old blocks before re-rendering', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.renderBlocks();
            controller.renderBlocks();

            var renderedBlocks = document.querySelectorAll('.block:not(.preview)');
            expect(renderedBlocks.length).toBe(2);
        });

        it('should insert blocks before the preview element', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.renderBlocks();

            var gameArea = document.getElementById('game-area');
            var children = gameArea.children;
            var lastChild = children[children.length - 1];
            expect(lastChild.classList.contains('preview')).toBe(true);
        });
    });

    describe('showPreview', function () {
        it('should set preview backgroundColor and opacity', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.showPreview('orange');

            expect(controller.preview.style.backgroundColor).toBe('orange');
            expect(controller.preview.style.opacity).toBe('1');
        });
    });

    describe('clearPreview', function () {
        it('should reset preview to transparent', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.showPreview('orange');
            controller.clearPreview();

            expect(controller.preview.style.backgroundColor).toBe('transparent');
            expect(controller.preview.style.opacity).toBe('0');
        });
    });

    describe('handleMerge', function () {
        it('should merge two red blocks and return success', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            var result = controller.handleMerge();

            expect(result.success).toBe(true);
            expect(result.newBlock.color).toBe('orange');
        });

        it('should update preview with the new color on merge', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.handleMerge();

            expect(controller.preview.style.backgroundColor).toBe('orange');
        });

        it('should update internal blocks state after merge', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.handleMerge();

            expect(controller.getBlocks().length).toBe(1);
            expect(controller.getBlocks()[0].color).toBe('orange');
        });

        it('should clear preview and re-render after timeout', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.renderBlocks();
            controller.handleMerge();

            jest.advanceTimersByTime(1000);

            expect(controller.preview.style.backgroundColor).toBe('transparent');
            var renderedBlocks = document.querySelectorAll('.block:not(.preview)');
            expect(renderedBlocks.length).toBe(1);
            expect(renderedBlocks[0].style.backgroundColor).toBe('orange');
        });

        it('should return failure when no blocks can be merged', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.setBlocks([]);
            var result = controller.handleMerge();

            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
        });

        it('should return failure when blocks have no matching pair', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();
            controller.setBlocks([
                { id: '1', color: 'red' },
                { id: '2', color: 'blue' },
            ]);
            var result = controller.handleMerge();

            expect(result.success).toBe(false);
        });
    });

    describe('getBlocks / setBlocks', function () {
        it('should get and set blocks', function () {
            var controller = new DomController(document, gameLogic);
            controller.init();

            var newBlocks = [{ id: 'x', color: 'green' }];
            controller.setBlocks(newBlocks);
            expect(controller.getBlocks()).toBe(newBlocks);
        });
    });
});
