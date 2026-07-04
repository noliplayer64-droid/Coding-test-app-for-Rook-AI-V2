(function () {
    'use strict';

    function getRequiredElement(selector, method) {
        var element;
        if (method === 'id') {
            element = document.getElementById(selector);
        } else if (method === 'querySelectorAll') {
            element = document.querySelectorAll(selector);
        } else {
            element = document.querySelector(selector);
        }

        if (!element || (element instanceof NodeList && element.length === 0)) {
            var error = new Error(
                'Required element not found: "' + selector + '" (method: ' + method + ')'
            );
            console.error(error.message);
            throw error;
        }

        return element;
    }

    function initGame() {
        var mergeBtn = getRequiredElement('merge-btn', 'id');
        var preview = getRequiredElement('.preview', 'querySelector');
        var redBlocks = document.querySelectorAll('.red');

        mergeBtn.addEventListener('click', function () {
            try {
                handleMerge(preview);
            } catch (err) {
                console.error('Merge operation failed:', err.message);
                alert('Something went wrong during the merge: ' + err.message);
            }
        });

        function handleMerge(preview) {
            redBlocks = document.querySelectorAll('.red');

            if (redBlocks.length < 2) {
                throw new Error(
                    'You need at least 2 red blocks to merge! Found: ' + redBlocks.length
                );
            }

            var firstBlock = redBlocks[0];
            var secondBlock = redBlocks[1];

            if (!firstBlock || !secondBlock) {
                throw new Error(
                    'Failed to access red blocks at indices 0 and 1 despite length check'
                );
            }

            firstBlock.style.display = 'none';
            secondBlock.style.display = 'none';
            preview.style.backgroundColor = 'orange';
            preview.style.opacity = 1;

            setTimeout(function () {
                try {
                    var gameArea = document.getElementById('game-area');
                    if (!gameArea) {
                        throw new Error('Game area element (#game-area) not found in DOM');
                    }

                    var newBlock = document.createElement('div');
                    newBlock.className = 'block orange';
                    newBlock.style.backgroundColor = 'orange';
                    gameArea.appendChild(newBlock);
                    preview.style.backgroundColor = 'transparent';
                } catch (err) {
                    console.error('Failed to create new block after merge:', err.message);
                }
            }, 1000);

            redBlocks = document.querySelectorAll('.red');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            try {
                initGame();
            } catch (err) {
                console.error('Game initialization failed:', err.message);
            }
        });
    } else {
        try {
            initGame();
        } catch (err) {
            console.error('Game initialization failed:', err.message);
        }
    }
})();
