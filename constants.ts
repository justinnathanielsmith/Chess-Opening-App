
import { OpeningRepertoire } from './types';

export const VIENNA_GAMBIT: OpeningRepertoire = {
  id: "vienna_gambit_main",
  name: "Vienna Gambit: Main Line",
  description: "An aggressive system where White uses the f-pawn to dismantle Black's center.",
  playerColor: 'w',
  root: {
    san: "root",
    next: {
      san: "e4",
      next: {
        san: "e5",
        next: {
          san: "Nc3",
          next: {
            san: "Nf6",
            next: {
              san: "f4",
              next: {
                san: "d5",
                next: {
                  san: "fxe5",
                  next: {
                    san: "Nxe4",
                    next: {
                      san: "Nf3",
                      comment: "The main tabiya of the Vienna Gambit.",
                      arrows: [['f3', 'd4'], ['f3', 'e5']]
                    }
                  }
                },
                variations: [
                  {
                    san: "exf4",
                    next: {
                      san: "e5",
                      next: {
                        san: "Ng8",
                        comment: "Black is forced back, giving White a huge space advantage."
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      }
    }
  }
};

export const RUY_LOPEZ: OpeningRepertoire = {
  id: "ruy_lopez_classical",
  name: "Ruy Lopez: Classical",
  description: "The gold standard of classical chess theory, pressuring the center via the Bb5 pin.",
  playerColor: 'w',
  root: {
    san: "root",
    next: {
      san: "e4",
      next: {
        san: "e5",
        next: {
          san: "Nf3",
          next: {
            san: "Nc6",
            next: {
              san: "Bb5",
              comment: "The Spanish move.",
              next: {
                san: "a6",
                next: {
                  san: "Ba4",
                  next: {
                    san: "Nf6",
                    next: {
                      san: "O-O",
                      comment: "White completes development. The battle for the center begins."
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};

export const REPERTOIRES = [VIENNA_GAMBIT, RUY_LOPEZ];
export const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
