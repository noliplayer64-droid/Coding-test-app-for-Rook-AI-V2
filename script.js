/* global gameLogic, DomController */
(function () {
    var logic = typeof gameLogic !== 'undefined' ? gameLogic : window.gameLogic;
    var Controller = typeof DomController !== 'undefined' ? DomController : window.DomController;

    if (!logic || !Controller) {
        var blocks = document.querySelectorAll('.red');
        var mergeBtn = document.getElementById('merge-btn');
        var preview = document.querySelector('.preview');

        mergeBtn.addEventListener('click', function () {
            if (blocks.length >= 2) {
                blocks[0].style.display = 'none';
                blocks[1].style.display = 'none';
                preview.style.backgroundColor = 'orange';
                preview.style.opacity = 1;

                setTimeout(function () {
                    var newBlock = document.createElement('div');
                    newBlock.className = 'block orange';
                    newBlock.style.backgroundColor = 'orange';
                    document.getElementById('game-area').appendChild(newBlock);
                    preview.style.backgroundColor = 'transparent';
                }, 1000);

                blocks = document.querySelectorAll('.red');
            } else {
                alert('You need at least 2 red blocks to merge!');
            }
        });
        return;
    }

    var controller = new Controller(document, logic);
    controller.init();
    controller.renderBlocks();

    var mergeBtn = document.getElementById('merge-btn');
    mergeBtn.addEventListener('click', function () {
        var result = controller.handleMerge();
        if (!result.success) {
            alert(result.error);
        }
    });
})();
