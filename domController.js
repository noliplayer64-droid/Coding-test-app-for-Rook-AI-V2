function DomController(document, gameLogic) {
    this.document = document;
    this.gameLogic = gameLogic;
    this.gameArea = null;
    this.preview = null;
    this.blocks = [];
}

DomController.prototype.init = function () {
    this.gameArea = this.document.getElementById('game-area');
    this.preview = this.document.querySelector('.preview');
    this.blocks = this.gameLogic.getInitialBlocks();
};

DomController.prototype.renderBlocks = function () {
    var existingBlocks = this.gameArea.querySelectorAll('.block:not(.preview)');
    for (var i = 0; i < existingBlocks.length; i++) {
        existingBlocks[i].remove();
    }

    for (var j = 0; j < this.blocks.length; j++) {
        var block = this.blocks[j];
        var el = this.document.createElement('div');
        el.className = 'block ' + block.color;
        el.style.backgroundColor = block.color;
        el.setAttribute('data-id', block.id);
        this.gameArea.insertBefore(el, this.preview);
    }
};

DomController.prototype.showPreview = function (color) {
    if (this.preview) {
        this.preview.style.backgroundColor = color;
        this.preview.style.opacity = '1';
    }
};

DomController.prototype.clearPreview = function () {
    if (this.preview) {
        this.preview.style.backgroundColor = 'transparent';
        this.preview.style.opacity = '0';
    }
};

DomController.prototype.handleMerge = function () {
    var result = this.gameLogic.performMerge(this.blocks);
    if (!result.success) {
        return { success: false, error: result.error };
    }

    this.blocks = result.blocks;
    this.showPreview(result.newBlock.color);

    var self = this;
    setTimeout(function () {
        self.renderBlocks();
        self.clearPreview();
    }, 1000);

    return { success: true, newBlock: result.newBlock };
};

DomController.prototype.getBlocks = function () {
    return this.blocks;
};

DomController.prototype.setBlocks = function (blocks) {
    this.blocks = blocks;
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DomController;
}
