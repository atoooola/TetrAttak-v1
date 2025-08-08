# In-progress
Refactor logging messages
add & refactor to use "PlayerID" type instead of "number"
Manage and display event messages for each player
Manage priorities in attack queue (lifespan, age or spead)
Display attack name instead of ID

# Feature List  
## Gameplay >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
**done**gameplay > same shape order for all players
**done**gameplay > manage events when line is done or tetrimino placed for updating score 
**done**gameplay > manage game over event
**done**gameplay > Enable variable number of players up to 10
**done**gameplay > send line to opponents when making two lines or more
**done**gameplay > Display next three shapes
**done**gameplay > Change levels and speed of fall
        gameplay > when a line is added with add(), add two holes instead of just one
**done**gameplay > when a line is completed only remove a cell if the weight is one and only make the above columns fall-down above remove cells
        gameplay > Bonus can have different time to live and so progress in the attack queue (add attributes, sort the queue continuously, display TTL on the right of each item:)
        gameplay > Fall Speed is influenced by each tetrimino weigth (cross with double weight will fall faster)
## Core >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>         
**done**Core > Describes tetrimino not only as a shape but as objectwith color & dureté/weight attribute to tetrimino
**done**Core > Describes grill cells not only as a shape but as objectwith color & dureté/weight attribute to tetrimino
**done**Core > Split bonus in a specific Class
**done**Core > Remove grid reference from tetrimino object
 (P1)   Core > New tetrimino appears from their last row now first row (one row at a time)
        Core > remove grid parameter from tetrimo creation. Need to pass grid width & heigth ?
 (P1)   Core > make new tetrimino appear from their last line only not their first line (and the others)
**done**Core > Typescript migration for all classes
**done**Core > p5.js migration to instance mode
        Core > BonusID should have its own type and managed as ENUM instead of :number
        Core > manage message to player about events or information (ex: bonus queue full, attack sent or received by )
**done**Core > Tetrimino > Add color & gravity attributes
        Core > Grid > Add color attribute, Add display effect attribute
## Documentation >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>         
**done**Doc > JSDoc for Game.ts
**done**Doc > JSDoc for Player.ts
**done**Doc > JSDoc for Grid.ts
**done**Doc > JSDoc for Tetrimino.ts
**done**Doc > JSDoc for BotPlayer.ts
**done**Doc > JSDoc for TetriminoQueue.ts
**done**Doc > JSDoc for BonusHandler.ts
**done**Doc > JSDoc for EventBus.ts
## Rendering >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
**done**Rendering > Line(s) cleared blink a few moment on the screen before being removed
        Rendering > Add color to tetromino for each shape falling & in next preview
        Rendering > Adapt grid size to screen size with minimum size 
**done**Rendering > display color of grid cells taking into account density/weight
 xxxxx  Rendering > display color of Tetrimino  taking into account density/weight
**done**Rendering > Display shadow of bottom position for active  tetrimino
**done**Rendering > Game over blinking on the screen screen
        Rendering > Place opponent grid depending on their ranking before or after the active player
**done**Rendering > Display Grid number / Player name
**done**Randering > Next tetriminos display taking into account tetrimino heigth
**done**Rendering > (bug) Display bug after Tetris and bonus generated. The grid color on bonus bar + text shift from 3/5 pix
                      console.log all display parameters. Text size ? Text bold ?    
## Metrics >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>                                  
**done**Metrics > Improve text layout
        Metrics > nb lines played  
**done**Metrics > Display player score MVP (score & level)
        Metrics > time since beginning of play & pieces per second
        Metrics > Bonus for combo
        Matrics > Consider speed of fall in each tetrimino score -> Score higher when dropped
## UI&Setting >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
        UI&Setting > configure player profile
**done**UI&Setting > configure keys for each player (code conf, not menu)
        UI&Setting > Menu to select number of players
        UI&Setting > control menu to manage constants
        UI&Setting > Hall of fame with 10 best scores
## BasicBot >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>  
**done**BasicBot > drop piece before score calculation, 
**done**BasicBot > avoid player score updatewhen simulating moves
        BasicBot > random select best move if several moves have the same score
**done**BasicBot > decompose move execution considering move delay/speed
**done**BasicBot > implement gravity instead of lowest column
**done**BasicBot > implement malus if canyon and no bar in the next n pieces
**done**BasicBot > implement different weigthing after passing 66% of the hight
**done**BasicBot > bug / a line is scored even if there should not be...
        BasicBot > go-down & shift left or right a piece to place it
        BasicBot > reduce canyon malus by 4x2 units considering visible next tetriminos  
        BasicBot > simulate the use of the hold (or next if empty) tetrimino and select best of the two
**done**BasicBot > bug. for bot, lines are "graphically" cleared by anticipation at the beginning of the move before the piece reach is drop position 
        AdvancedBot considering n next moves
## Controls >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
**done**left&right > left & right control
**done**rotate&accelerate > rotate & accelerate controls
**done**hold&release > Implement hold feature with display on bottom right of the grid
**done**hold&release > bug. store shape instead of shapeID but shapeID is needed for display not shape
**done**hold&release > bug. hold keys keeps being down even when released
**done**hold&release > bug. hold keys keeps being down even when released
**done**hold&release > bug. released piece is added in the middle left or right border if larger than the current tetrimino (=> prevent releasing and send a message
**done**hold&release > bug. continuously holding tetrimino freeze the drop / game 
**done**accelerate > bug. Bot Acceleration is not maintained when the player 2 key is not maintained 
**done**drop     > drop tetrimino to the bottom of the grid
**done**drop     > bug. gameOver not detected as long as the drop key is pressed                     
        controller > support xBox360 controller
        pause > pause mode  for all players
**done**sendBonus > send bonus to the specified grid
## Multiplayer >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
        Multiplayer > Multiplayer back-end logic on node.js
## bonus mode >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
**done**bonus mode > generate bonus when making 2+ lines
**done**bonus mode > bug. addBonus() never address line 19  
**done**bonus mode > (bug) avoid endless loop when less bloc availables than needed
**done**bonus mode > capture Bonus in completed lines in a player fifo queue 
**done**bonus mode > display bonus pipe bellow the grid
**done**bonus mode > (bug) Bonus not won when four lines are made with bar
**done**bonus mode > (bug) Bonus list not properly displayed => add a method to display a bonus with its text
**done**bonus mode > Limit bonus Queue to grid width
**done**bonus mode > Display an alert when there is the event "Limit bonus Queue to grid width"
**done**bonus mode > send active bonus in queue to player N. receivedAttack queue (based on keyboard) 
**done**bonus mode > display the queue of attack on the left of the grid
**done**bones mode > after n seconds the next available attack becomes active and is removed from the queue
        bonus mode > when doing 2+ cEventLinesCleared, the next attack is neutralized
        bonus mode > when looking at previous & next players do not consider player whose game is over 
**done**bonus mode > A (Add Line) : Empile une ligne en bas du terrain du joueur ciblé. Cette ligne comporte deux trous (ou plus) placés aléatoirement.
**done**bonus mode > B (Special Blocks Clear) : Transforme les blocs spéciaux sur le terrain de la cible en blocs normaux. N'affecte pas les blocs de l'inventaire.
**done**bonus mode > C (Clear Line) : Supprime la ligne la plus basse du terrain de la cible.
        bonus mode > G (Block Gravity) : Fait tomber les blocs en porte-à-faux du terrain ciblé.
**done**bonus mode > + (plus shape) : send plus shape (8th shape) in hold or active tetrimino
        bonus mode > > (speed) : accelerate speed for 10 seconds
**done**bonus mode > N (Nuke Field) : Efface tous les blocs du terrain ciblé.
        bonus mode > O (Block Bomb) : Fait exploser les blocs O du terrain ciblé. Si le bloc O est au milieu d'autres blocs, il créera simplement un trou de 3x3. S'il est situé dans les lignes supérieures, certains blocs "voleront" plusieurs lignes au-dessus, isolés.
        bonus mode > Q (Block Quake) : Crée une sorte de tremblement de terre sur le terrain ciblé. Les différentes lignes sont décalées d'un ou plusieurs blocs.
 (2222) bonus mode > R (Random Blocks Clear) : Supprime des blocs aléatoirement sur le terrain ciblé, laissant des trous à la place.
**done**bonus mode > S (Switch Fields) : Echange votre terrain avec celui de l'adversaire ciblé. Si l'un des deux terrains est trop haut (à moins de six lignes de la limite supérieure), les blocs correspondant seront supprimés avant l'échange...
        bonus mode > L (Left Gravity) : Même effet que Block Gravity, sauf que les pièces "tombent" sur le côté gauche du terrain au lieu de tomber sur le bas.
        bonus mode > P (Piece Change) : Change la pièce qui est en train de tomber sur le terrain de la cible en une autre pièce (choisie aléatoirement).
        bonus mode > Z (Zebra Field) : Supprime une colonne sur deux dans le terrain ciblé. Il ne reste après que des lignes.
**done**bonus mode > BUG - if not enough blocks are filled some/all addBonus are not added
# Workflow  
## workflow > Unit test automation for grid class >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
## typescript migration >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
**done** game.ts typescript migration
**done** player.ts typescript migration
**done** grid.ts typescript migration
**done** tetrimino.ts typescript migration
**done** botplayer.ts typescript migration
**done** bonushandler.ts typescript migration

## hosting > Host game on Nodejs container on NAS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
## hosting > CI-CD & cloud migration >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
## observability with open >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>  

 ---------------------------------------------------------------------------------------

# Tetris scoring system
Soft drop 1 x distance 
Hard Drop 2 x distance
Single Line Clear 100 
Double Line Clear 200 
Triple Line Clear 500 
T-Spin 400  without line clear
Tetris line clear 800
T-Spin single 800   1x line cleared
T-Spin Double 1200  2x line cleared
T-Spin Triple 1600  3x line cleared
Back to back 0.5 x Tetris or T-Spin 

"Back-to-Back" (often abbreviated as "B2B") refers to a sequence of special line clears achieved without any "standard" line clears in between. These special line clears typically include T-Spin clears (singles, doubles, triples) and Tetris line clears (clearing four lines at once with an I-piece).

In Tetris, a **T-Spin**  is the process of rotating a “T” shaped Tetrimino in order to fit it in a location that it could not otherwise land in by falling naturally 
https://tetris.wiki/T-Spin_Guide 
https://tetris.wiki/T-Spin_Guide
https://tetris.fandom.com/wiki/T-Spin_Double_Setups
megarama arcueilhow-to-perform-a-t-spin-in-tetris