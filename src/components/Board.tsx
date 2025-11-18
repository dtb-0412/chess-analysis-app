import {
	useState,
	useEffect,
	useLayoutEffect,
	useRef,
	useMemo,
	useCallback,
} from 'react';
import Chessground from 'react-chessground';
import { Chess, parseSquare, makeSquare, charToRole } from 'chessops';
import { parseFen, makeFen } from 'chessops/fen';
import chessgroundConfig from './Board.configs';
import { useHistory, getItem } from '../contexts/History';

import type { JSX } from 'react';
import type { Key } from 'chessground/types';
import type { NormalMove, Piece } from 'chessops';
import type { HistoryItem } from '../contexts/History';

import 'react-chessground/dist/styles/chessground.css';
import styles from './Board.module.css';

const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const promotionPieces = ['n', 'b', 'r', 'q'];

const makePieceImageUrl = (pieceTheme: string, color: string, role: string) => {
	const pieceName = `${color[0].toLowerCase()}${role[0].toUpperCase()}`;
	return `/images/pieces/${pieceTheme}/${pieceName}.svg`;
};

function ChessBoard(): JSX.Element {
	const [lastMove, setLastMove] = useState<Key[] | null>(null);
	const [promotionMove, setPromotionMove] = useState<{
		from: string;
		to: string;
		color: 'white' | 'black';
	} | null>(null);
	const [showPromotion, setShowPromotion] = useState(false);

	const [config, setConfig] = useState(chessgroundConfig);

	const setup = parseFen(startFen).unwrap();
	const [pos, setPos] = useState<Chess>(Chess.fromSetup(setup).unwrap());

	const [historyState, historyDispatch] = useHistory();

	const [pieceTheme, setPieceTheme] = useState('merida');
	const [boardSize, setBoardSize] = useState(0);
	const containerRef = useRef<HTMLDivElement>(null);

	const onMove = (from: string, to: string) => {
		const fromSquare = parseSquare(from)!;
		const toSquare = parseSquare(to)!;
		const piece: Piece = pos.board.get(fromSquare)!;
		const move: NormalMove = { from: fromSquare, to: toSquare };
		const isPromotion =
			piece.role === 'pawn' &&
			((piece.color === 'white' && to[1] === '8') ||
				(piece.color === 'black' && to[1] === '1'));
		// Play the move and update states
		const newPos = pos.clone();
		newPos.play(move);
		setPos(newPos);

		const newLastMove = [from, to] as Key[];
		setLastMove(newLastMove);

		if (isPromotion) {
			setPromotionMove({ from, to, color: piece.color });
			setShowPromotion(true);
		} else {
			const newItem: HistoryItem = {
				fen: makeFen(newPos.toSetup()),
				lastMove: newLastMove,
			};
			historyDispatch({ type: 'UPDATE', item: newItem });
		}
	};

	const movable = useMemo(() => {
		// Retrieve a map of all legal moves from chessops and convert to chessground format
		const dests = new Map<Key, Key[]>();
		const allMoves = pos.allDests();
		for (const [from, squares] of allMoves) {
			const fromSquare = makeSquare(from);
			const toSquares: Key[] = [];
			for (const square of squares) {
				toSquares.push(makeSquare(square));
			}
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

	const handlePromotion = (role: string) => {
		// Replace the pawn with the selected promotion piece
		const setup = pos.toSetup();
		setup.board.set(parseSquare(promotionMove!.to)!, {
			role: charToRole(role)!,
			color: promotionMove!.color,
			promoted: true,
		});

		const newPos = Chess.fromSetup(setup).unwrap();
		setPos(newPos);

		const newItem: HistoryItem = {
			fen: makeFen(setup),
			lastMove: lastMove ? [...lastMove] : null,
		};
		historyDispatch({ type: 'UPDATE', item: newItem });

		setPromotionMove(null);
		setShowPromotion(false);
	};

	const playback = useCallback(
		(index: number) => {
			// Roll back to a specific position in history
			const item: HistoryItem = getItem(historyState, index);
			setPos(Chess.fromSetup(parseFen(item.fen).unwrap()).unwrap());
			setLastMove(item.lastMove ? [...item.lastMove] : null);

			historyDispatch({ type: 'GO_TO', index });

			setPromotionMove(null);
			setShowPromotion(false);
		},
		[historyState]
	);

	const getPromotionStyle = () => {
		// Calculate the position and size of the promotion selection div
		if (!promotionMove) {
			return {};
		}

		const file = promotionMove.to.charCodeAt(0) - 'a'.charCodeAt(0);
		const rank = 8 - Number(promotionMove.to[1]);
		const squareSize = boardSize / 8;
		return {
			position: 'absolute' as const,
			left: `${file * squareSize}px`,
			top: `${
				(promotionMove.color === 'white' ? rank : rank - 3) * squareSize
			}px`,
			width: `${squareSize}px`,
			height: `${squareSize * 4}px`,
		};
	};

	useEffect(() => {
		historyDispatch({
			type: 'INIT',
			item: { fen: startFen, lastMove: null },
		});
	}, []);

	useEffect(() => {
		// Keyboard navigation for playback
		const handleKeyDown = (event: KeyboardEvent) => {
			switch (event.key) {
				case 'ArrowLeft': {
					// To previous position
					playback(historyState.index - 1);
					return;
				}
				case 'ArrowRight': {
					// To next position
					playback(historyState.index + 1);
					return;
				}
				case 'ArrowDown': {
					// To first position
					playback(0);
					return;
				}
				case 'ArrowUp': {
					// To latest position
					playback(historyState.history.length - 1);
					return;
				}
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [historyState, playback]);

	useLayoutEffect(() => {
		const updateBoardSize = () => {
			if (containerRef.current) {
				setBoardSize(
					containerRef.current.getBoundingClientRect().width
				);
			}
		};

		updateBoardSize();
		window.addEventListener('resize', updateBoardSize);
		return () => window.removeEventListener('resize', updateBoardSize);
	}, []);

	return (
		<div className={styles.container} ref={containerRef}>
			<Chessground
				width={'100%'}
				height={'100%'}
				{...config}
				fen={makeFen(pos.toSetup())}
				turnColor={pos.turn}
				movable={movable}
				lastMove={lastMove}
				onMove={onMove}
			/>
			{/* Promotion selection */}
			{showPromotion && promotionMove && (
				<div
					className={styles.promotionOverlay}
					onClick={() => playback(historyState.index)}
				>
					<div
						style={getPromotionStyle()}
						className={styles.promotionSelection}
						onClick={(event) => event.stopPropagation()}
					>
						{(pos.turn === 'white'
							? promotionPieces
							: [...promotionPieces].reverse()
						).map((role) => (
							<span
								className={styles.pieceContainer}
								key={role}
								onClick={() => handlePromotion(role)}
							>
								<img
									className={styles.pieceImage}
									src={makePieceImageUrl(
										pieceTheme,
										promotionMove.color,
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
