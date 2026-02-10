import { useState, useEffect } from 'react'
import { Chessboard } from 'react-chessboard'
import { Chess } from 'chess.js'
import './App.css'

function App() {
  const [game, setGame] = useState(new Chess())
  const [boardOrientation, setBoardOrientation] = useState('white')
  const [gameStatus, setGameStatus] = useState('playing')

  useEffect(() => {
    console.log('🎮 App mounted - Chess game initialized')
    console.log('Initial FEN:', game.fen())
  }, [])

  const makeMove = ({ piece, sourceSquare, targetSquare }) => {
    console.log('🎯 makeMove called:', { piece, sourceSquare, targetSquare })

    // targetSquare が無い (盤外ドロップなど) は無効
    if (!targetSquare) {
      console.log('❌ No target square')
      return false
    }

    const gameCopy = new Chess(game.fen())
    console.log('Current FEN:', game.fen())
    try {
      const targetPieceBefore = gameCopy.get(targetSquare)
      const sourcePieceBefore = gameCopy.get(sourceSquare)
      console.log('Piece at source before move:', sourcePieceBefore)
      console.log('Piece at target before move:', targetPieceBefore)
    } catch (e) {
      console.log('Could not read squares:', e)
    }
    console.log('Current turn:', game.turn() === 'w' ? 'White' : 'Black')
    console.log('Valid moves:', gameCopy.moves({ verbose: true }).slice(0, 5)) // 最初の5手を表示
    
    try {
      const legalMoves = gameCopy.moves({ verbose: true })
      const isLegal = legalMoves.some(m => m.from === sourceSquare && m.to === targetSquare)
      console.log('Legal moves count:', legalMoves.length, 'isLegal:', isLegal)

      const result = gameCopy.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q'
      })
      
      console.log('Move result:', result)
      try {
        const targetPieceAfter = gameCopy.get(targetSquare)
        const sourcePieceAfter = gameCopy.get(sourceSquare)
        console.log('Piece at source after move:', sourcePieceAfter)
        console.log('Piece at target after move:', targetPieceAfter)
      } catch (e) {
        console.log('Could not read squares after move:', e)
      }
      
      if (result === null) {
        console.log('❌ Invalid move - move returned null')
        return false
      }
      
      console.log('✅ Valid move - updating game state')
      console.log('New FEN:', gameCopy.fen())
      setGame(gameCopy)
      
      // ゲーム状態をチェック
      if (gameCopy.isCheckmate()) {
        console.log('🏁 Checkmate!')
        setGameStatus('checkmate')
      } else if (gameCopy.isDraw()) {
        console.log('🤝 Draw!')
        setGameStatus('draw')
      } else if (gameCopy.isCheck()) {
        console.log('⚠️ Check!')
        setGameStatus('check')
      } else {
        setGameStatus('playing')
      }
      
      return true
    } catch (e) {
      console.error('❌ Move error:', e)
      return false
    }
  }

  const resetGame = () => {
    console.log('🔄 Resetting game')
    setGame(new Chess())
    setGameStatus('playing')
  }

  const flipBoard = () => {
    console.log('🔀 Flipping board')
    setBoardOrientation(boardOrientation === 'white' ? 'black' : 'white')
  }

  const getStatusMessage = () => {
    if (gameStatus === 'checkmate') {
      const winner = game.turn() === 'b' ? 'White' : 'Black'
      return `${winner} wins by checkmate!`
    } else if (gameStatus === 'draw') {
      return 'Draw!'
    } else if (gameStatus === 'check') {
      return `${game.turn() === 'w' ? 'White' : 'Black'} is in check`
    }
    return `${game.turn() === 'w' ? 'White' : 'Black'}'s turn`
  }

  return (
    <div className="chess-container">
      <div className="chess-header">
        <h1>♟️ Chess Game</h1>
      </div>
      
      <div className="chess-main">
        <div className="chess-board-wrapper">
          <Chessboard
            options={{
              position: game.fen(),
              onPieceDrop: makeMove,
              orientation: boardOrientation,
              boardWidth: 500,
            }}
          />
        </div>
        
        <div className="chess-info">
          <div className="game-status">
            <h2>{getStatusMessage()}</h2>
          </div>
          
          <div className="game-controls">
            <button onClick={resetGame} className="btn btn-primary">
              New Game
            </button>
            <button onClick={flipBoard} className="btn btn-secondary">
              Flip Board
            </button>
          </div>
          
          <div className="move-history">
            <h3>Moves: {game.moves({ verbose: true }).length > 0 ? 'In progress' : 'No moves yet'}</h3>
            <p className="fen-display">FEN: {game.fen()}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
