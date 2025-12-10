import Chessground from 'react-chessground';
import chessgroundConfig from './Board.configs';

import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { Chess, parseSquare, makeSquare } from 'chessops';
import { parseFen, makeFen } from 'chessops/fen';
import { useHistory, getItem, printHistory } from '../../contexts/History';
import { applyBoardTheme, applyPieceTheme, getPieceImageUrl, BOARD_THEMES, PIECE_THEMES } from '../../utils/Theme';

import type { JSX } from 'react';
import type { Key } from 'chessground/types';
import type { Piece, Color, Role } from 'chessops';
import type { BoardTheme, PieceTheme } from '../../utils/Theme';

import 'react-chessground/dist/styles/chessground.css';
import './Board.theme.css';
import styles from './Board.module.css';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PROMOTION_PIECES = [
	'queen',
	'rook',
	'bishop',
	'knight'
] as Role[];

type BoardProps = {
	fen?: string
}

function ChessBoard({ fen = START_FEN }: BoardProps): JSX.Element {
	const setup = parseFen(fen).unwrap();
	const [pos, setPos] = useState(Chess.fromSetup(setup).unwrap());
	const [lastMove, setLastMove] = useState<Key[] | null>(null);
	const [promotion, setpromotion] = useState<{
		from: string;
		to: string;
		color: Color;
	} | null>(null);
	const [showPromotion, setShowPromotion] = useState(false);

	const [historyState, historyDispatch] = useHistory();

	const [config, setConfig] = useState(chessgroundConfig);
	const [pieceTheme, setPieceTheme] = useState<PieceTheme>('Bases');
	const [boardTheme, setBoardTheme] = useState<BoardTheme>('Blue');
	const [boardSize, setBoardSize] = useState(0);

	const containerRef = useRef<HTMLDivElement>(null);
	const logHistory = useRef(-2);
	const ctrl = useRef(false);
	const boardThemeIdx = useRef(0);
	const pieceThemeIdx = useRef(0);


	/**
	 * Callback function when a move is made on the board
	 * Play the move, handle promotions, and update history
	 * @param from Initial square
	 * @param to Destination square
	 * @param capturedPiece Captured piece, if any
	 */
	const onMove = (from: Key, to: Key, capturedPiece?: Piece) => {
		const fromSquare = parseSquare(from)!;
		const toSquare = parseSquare(to)!;
		const piece = pos.board.get(fromSquare)!;
		const isPromotion = 
			piece.role === 'pawn' && (
				(piece.color === 'white' && to[1] === '8') ||
				(piece.color === 'black' && to[1] === '1')
			);
		// Play the move and update states
		const newPos = pos.clone();
		newPos.play({
			from: fromSquare, to: toSquare
		});
		setPos(newPos);
		setLastMove([from, to]);

		if (isPromotion) { // Enter promotion process
			setpromotion({ 
				from, to,
				color: piece.color
			});
			setShowPromotion(true);
		}
		else { // Update history
			historyDispatch({
				type: 'UPDATE',
				item: {
					fen: makeFen(newPos.toSetup()),
					lastMove: [from, to],
				}
			});
		}
	};

	/**
	 * Calculate and memoize all legal moves in the current position
	 * @returns Movable configuration for Chessground
	 */
	const movable = useMemo(() => {
		const dests = new Map<Key, Key[]>();
		const allMoves = pos.allDests();
		for (const [from, squares] of allMoves) {
			const fromSquare = makeSquare(from);
			const toSquares = Array.from(squares, makeSquare);
			dests.set(fromSquare, toSquares);
		}

		const movableConfig = config.movable!;
		return {
			dests,
			color: pos.turn,
			free: movableConfig.free,
			showDests: movableConfig.showDests,
			rookCastle: movableConfig.rookCastle,
		};
	}, [pos, config]);

	/**
	 * Handle promotion by replacing the pawn with the selected piece
	 * @param role Promotion piece role
	 */
	const handlePromotion = (role: Role) => {
		const setup = pos.toSetup();
		setup.board.set(parseSquare(promotion!.to)!, {
			role: role,
			color: promotion!.color,
			promoted: true,
		});

		setPos(Chess.fromSetup(setup).unwrap());
		setpromotion(null);
		setShowPromotion(false);

		historyDispatch({
			type: 'UPDATE',
			item: {
				fen: makeFen(setup),
				lastMove: lastMove ? [...lastMove] : null,
			}
		});
	};

	/**
	 * Callback function for navigating move history
	 * Roll back to the designated position
	 * @param index Position index in history
	 */
	const playback = useCallback((index: number) => {
		const item = getItem(historyState, index);
		setPos(Chess.fromSetup(parseFen(item.fen).unwrap()).unwrap());
		setLastMove(item.lastMove ? [...item.lastMove] : null);
		setpromotion(null);
		setShowPromotion(false);

		historyDispatch({
			type: 'PLAYBACK',
			index
		});
		logHistory.current = index;
	}, [historyState]);

	/**
	 * Calculate the position and size of the promotion overlay, based on board size and the promotion square
	 * @returns CSS properties object
	 */
	const getPromotionStyle = () => {
		if (!promotion) {
			return {};
		}

		const file = promotion.to.charCodeAt(0) - 'a'.charCodeAt(0);
		const rank = 8 - Number(promotion.to[1]);
		const squareSize = boardSize / 8;
		return {
			position: 'absolute' as const,
			left: `${file * squareSize}px`,
			top: `${(promotion.color === 'white' ? rank : rank - 3) * squareSize}px`,
			width: `${squareSize}px`,
			height: `${squareSize * 4}px`,
		};
	};

	// Initialize default theme
	useLayoutEffect(() => {
		applyBoardTheme(boardTheme);
		applyPieceTheme(pieceTheme);

		boardThemeIdx.current = BOARD_THEMES.indexOf(boardTheme);
		pieceThemeIdx.current = PIECE_THEMES.indexOf(pieceTheme);
	}, []);

	// Initialize board size to fit container
	useLayoutEffect(() => {
		if (!containerRef.current) {
			return;
		}

		const observer = new ResizeObserver(entries => {
			const width = entries[0].contentRect.width;
			setBoardSize(width);
			console.log("Resize: ", width);
		});
		observer.observe(containerRef.current);

		return () => observer.disconnect();
	}, []);

	// Initialize history with starting position
	useEffect(() => {
		historyDispatch({
			type: 'INIT',
			item: { fen: START_FEN, lastMove: null },
		});
	}, []);

	// Log history state on change with flag
	useEffect(() => {
		if (logHistory.current < -1) return;

		if (logHistory.current === -1) {
			printHistory(historyState);
			logHistory.current = -2;
			return;
		}
		
		printHistory(historyState, logHistory.current);
		logHistory.current = -2;
	}, [historyState, logHistory]);

	// Keyboard interactions
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			switch (e.key) {
				case 'ArrowLeft': { // To previous position
					if (ctrl.current) { // To previous piece theme
						if (pieceThemeIdx.current > 0) {
							const newIdx = pieceThemeIdx.current - 1;
							const newTheme = PIECE_THEMES[newIdx];
							setPieceTheme(newTheme);
							applyPieceTheme(newTheme);
							pieceThemeIdx.current = newIdx;
						}
						return;
					}

					if (historyState.index > 0) {
						playback(historyState.index - 1);
					}
					return;
				}
				case 'ArrowRight': { // To next position
					if (ctrl.current) { // To next piece theme
						if (pieceThemeIdx.current < PIECE_THEMES.length - 1) {
							const newIdx = pieceThemeIdx.current + 1;
							const newTheme = PIECE_THEMES[newIdx];
							setPieceTheme(newTheme);
							applyPieceTheme(newTheme);
							pieceThemeIdx.current = newIdx;
						}
						return;
					}

					if (historyState.index < historyState.history.length - 1) {
						playback(historyState.index + 1);
					}
					return;
				}
				case 'ArrowDown': { // To first position
					if (ctrl.current) { // To previous board theme
						if (boardThemeIdx.current > 0) {
							const newIdx = boardThemeIdx.current - 1;
							const newTheme = BOARD_THEMES[newIdx];
							setBoardTheme(newTheme);
							applyBoardTheme(newTheme);
							boardThemeIdx.current = newIdx;
						}
						return;
					}

					if (historyState.index !== 0) {
						playback(0);
					}
					return;
				}
				case 'ArrowUp': { // To latest position
					if (ctrl.current) { // To next board theme
						if (boardThemeIdx.current < BOARD_THEMES.length - 1) {
							const newIdx = boardThemeIdx.current + 1;
							const newTheme = BOARD_THEMES[newIdx];
							setBoardTheme(newTheme);
							applyBoardTheme(newTheme);
							boardThemeIdx.current = newIdx;
						}
						return;
					}

					if (historyState.index !== historyState.history.length - 1) {
						playback(historyState.history.length - 1);
					}
					return;
				}
				case 'Control': {
					ctrl.current = true;
					return;
				}
				case 'p': { // Print all history
					logHistory.current = -1;
					return;
				}
			}
		};

		const handleKeyUp = (e: KeyboardEvent) => {
			switch (e.key) {
				case 'Control': {
					ctrl.current = false;
					return;
				}
			}
		}

		window.addEventListener('keydown', handleKeyDown);
		window.addEventListener('keyup', handleKeyUp);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
			window.removeEventListener('keyup', handleKeyUp);
		}
	}, [historyState, playback]);

	return (
		<div
			className={styles.boardWrapper}
			ref={containerRef}
		>
			<Chessground
				width={boardSize}
				height={boardSize}
				{...config}
				fen={makeFen(pos.toSetup())}
				turnColor={pos.turn}
				movable={movable}
				lastMove={lastMove}
				onMove={onMove}
			/>
			{/* Promotion overlay */}
			{promotion && showPromotion && (
				<div
					className={styles.promotionOverlay}
					onClick={() => playback(historyState.index)}
				>
					<div
						style={getPromotionStyle()}
						className={styles.promotionSelection}
						onClick={(e) => e.stopPropagation()}
					>
						{(promotion.color === 'white'
							? PROMOTION_PIECES
							: [...PROMOTION_PIECES].reverse()
						).map((role) => (
							<span
								className={styles.pieceWrapper}
								key={role}
								onClick={() => handlePromotion(role)}
							>
								<img
									className={styles.pieceImage}
									src={getPieceImageUrl(
										pieceTheme,
										promotion.color,
										role
									)}
								/>
							</span>
						))}
					</div>
				</div>
			)}
		</div>
	);
}

export default ChessBoard;
export { START_FEN };