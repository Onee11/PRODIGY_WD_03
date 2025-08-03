
class TicTacToe {
            constructor() {
                this.board = Array(9).fill('');
                this.currentPlayer = 'X';
                this.gameActive = true;
                this.isAIMode = false;
                this.scores = {
                    pvp: { X: 0, O: 0, draw: 0 },
                    ai: { X: 0, AI: 0, draw: 0 }
                };
                
                this.winningConditions = [
                    [0, 1, 2], [3, 4, 5], [6, 7, 8], 
                    [0, 3, 6], [1, 4, 7], [2, 5, 8], 
                    [0, 4, 8], [2, 4, 6] 
                ];
                
                this.initializeEventListeners();
                this.updateDisplay();
                this.updateScores();
            }
            
            initializeEventListeners() {
                
                document.querySelectorAll('.cell').forEach(cell => {
                    cell.addEventListener('click', (e) => this.handleCellClick(e));
                });
                
                
                document.getElementById('pvp-mode').addEventListener('click', () => this.setMode(false));
                document.getElementById('ai-mode').addEventListener('click', () => this.setMode(true));
                
                
                document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
                
                
                document.addEventListener('keydown', (e) => this.handleKeyDown(e));
            }
            
            handleKeyDown(e) {
                if (e.key >= '1' && e.key <= '9') {
                    const index = parseInt(e.key) - 1;
                    const cell = document.querySelector(`[data-index="${index}"]`);
                    if (cell && this.board[index] === '' && this.gameActive) {
                        this.handleCellClick({ target: cell });
                    }
                } else if (e.key === 'r' || e.key === 'R') {
                    this.resetGame();
                }
            }
            
            setMode(aiMode) {
                this.isAIMode = aiMode;
                this.resetGame();
                
                
                const pvpBtn = document.getElementById('pvp-mode');
                const aiBtn = document.getElementById('ai-mode');
                
                pvpBtn.classList.toggle('active', !aiMode);
                aiBtn.classList.toggle('active', aiMode);
                
                
                const scoreLabel = document.getElementById('score-o-label');
                scoreLabel.style.opacity = '0';
                setTimeout(() => {
                    scoreLabel.textContent = aiMode ? 'AI' : 'Player O';
                    scoreLabel.style.opacity = '1';
                    this.updateScores();
                }, 150);
            }
            
            handleCellClick(e) {
                const cell = e.target;
                const index = parseInt(cell.dataset.index);
                
                if (this.board[index] !== '' || !this.gameActive) {
                    
                    cell.style.animation = 'none';
                    cell.offsetHeight; 
                    cell.style.animation = 'shake 0.5s ease-in-out';
                    return;
                }
                
                this.makeMove(index, this.currentPlayer);
                
                if (this.gameActive && this.isAIMode && this.currentPlayer === 'O') {
                    setTimeout(() => this.makeAIMove(), 300);
                }
            }
            
            makeMove(index, player) {
                this.board[index] = player;
                const cell = document.querySelector(`[data-index="${index}"]`);
                
                
                cell.textContent = player;
                cell.classList.add('filled', player.toLowerCase());
                
                
                cell.setAttribute('aria-label', `Cell ${index + 1}, ${player}`);
                
                if (this.checkWinner()) {
                    const winnerName = this.isAIMode && player === 'O' ? 'AI' : 'Player ' + player;
                    this.endGame(`${winnerName} wins!`, true);
                    const currentScores = this.isAIMode ? this.scores.ai : this.scores.pvp;
                    if (this.isAIMode && player === 'O') {
                        currentScores.AI++;
                    } else {
                        currentScores[player]++;
                    }
                    this.highlightWinningCells();
                } else if (this.board.every(cell => cell !== '')) {
                    this.endGame("It's a draw!", false);
                    const currentScores = this.isAIMode ? this.scores.ai : this.scores.pvp;
                    currentScores.draw++;
                } else {
                    this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
                    this.updateDisplay();
                }
                
                this.updateScores();
            }
            
            makeAIMove() {
                if (!this.gameActive) return;
                
                this.updateDisplay("AI is thinking...", false, true);
                
                setTimeout(() => {
                    const bestMove = this.getBestMove();
                    this.makeMove(bestMove, 'O');
                }, 800);
            }
            
            getBestMove() {
                
                for (let i = 0; i < 9; i++) {
                    if (this.board[i] === '') {
                        this.board[i] = 'O';
                        if (this.checkWinner()) {
                            this.board[i] = '';
                            return i;
                        }
                        this.board[i] = '';
                    }
                }
                
                
                for (let i = 0; i < 9; i++) {
                    if (this.board[i] === '') {
                        this.board[i] = 'X';
                        if (this.checkWinner()) {
                            this.board[i] = '';
                            return i;
                        }
                        this.board[i] = '';
                    }
                }
                
                
                if (this.board[4] === '') {
                    return 4;
                }
                
                
                const corners = [0, 2, 6, 8];
                const availableCorners = corners.filter(i => this.board[i] === '');
                if (availableCorners.length > 0) {
                    return availableCorners[Math.floor(Math.random() * availableCorners.length)];
                }
                
                
                const sides = [1, 3, 5, 7];
                const availableSides = sides.filter(i => this.board[i] === '');
                if (availableSides.length > 0) {
                    return availableSides[Math.floor(Math.random() * availableSides.length)];
                }
                
                
                const availableCells = this.board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
                return availableCells[Math.floor(Math.random() * availableCells.length)];
            }
            
            checkWinner() {
                return this.winningConditions.some(condition => {
                    const [a, b, c] = condition;
                    return this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c];
                });
            }
            
            highlightWinningCells() {
                this.winningConditions.forEach(condition => {
                    const [a, b, c] = condition;
                    if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                        [a, b, c].forEach((index, i) => {
                            setTimeout(() => {
                                document.querySelector(`[data-index="${index}"]`).classList.add('winning');
                            }, i * 100);
                        });
                    }
                });
            }
            
            endGame(message, isWin = false) {
                this.gameActive = false;
                this.updateDisplay(message, isWin);
            }
            
            updateDisplay(message = null, isWin = false, isAIThinking = false) {
                const gameInfo = document.getElementById('game-info');
                
                if (message) {
                    gameInfo.textContent = message;
                    gameInfo.classList.toggle('winner', isWin);
                    gameInfo.classList.toggle('ai-thinking', isAIThinking);
                } else if (this.gameActive) {
                    const playerName = this.isAIMode && this.currentPlayer === 'O' ? 'AI' : `Player ${this.currentPlayer}`;
                    gameInfo.textContent = `${playerName}'s turn`;
                    gameInfo.classList.remove('winner', 'ai-thinking');
                }
            }
            
            updateScores() {
                const currentScores = this.isAIMode ? this.scores.ai : this.scores.pvp;
                
                
                this.animateScoreChange('score-x', currentScores.X);
                this.animateScoreChange('score-o', this.isAIMode ? currentScores.AI : currentScores.O);
                this.animateScoreChange('score-draw', currentScores.draw);
            }
            
            animateScoreChange(elementId, newValue) {
                const element = document.getElementById(elementId);
                const currentValue = parseInt(element.textContent);
                
                if (newValue !== currentValue) {
                    element.style.transform = 'scale(1.2)';
                    element.style.color = 'var(--accent-tertiary)';
                    
                    setTimeout(() => {
                        element.textContent = newValue;
                        element.style.transform = 'scale(1)';
                        element.style.color = '';
                    }, 150);
                } else {
                    element.textContent = newValue;
                }
            }
            
            resetGame() {
                this.board = Array(9).fill('');
                this.currentPlayer = 'X';
                this.gameActive = true;
                
                
                document.querySelectorAll('.cell').forEach((cell, index) => {
                    setTimeout(() => {
                        cell.textContent = '';
                        cell.classList.remove('filled', 'x', 'o', 'winning');
                        cell.setAttribute('aria-label', `Cell ${index + 1}`);
                        cell.style.animation = 'cellFill 0.3s ease-out reverse';
                    }, index * 50);
                });
                
                setTimeout(() => {
                    this.updateDisplay();
                }, 500);
            }
        }
        
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
        `;
        document.head.appendChild(style);
        
        
        document.addEventListener('DOMContentLoaded', () => {
            new TicTacToe();
        });
   