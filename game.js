// ----------------------------- KONFIGURASI GAME -------------------------------
const config = {
    type: Phaser.AUTO,
    parent: 'gameContainer',
    width: 1000,
    height: 700,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1000,
        height: 700
    },
    physics: {
        default: 'arcade',
        arcade: {
            debug: false,
            gravity: { y: 0 }
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    },
    audio: {
        disableWebAudio: false,
        noAudio: false
    },
    pixelArt: true,
    backgroundColor: '#050510'
};

// Variabel global
let player;
let cursors;
let bullets;
let enemies;
let score = 0;
let scoreText;
let lives = 3;
let livesText;
let gameOverFlag = false;
let shootCooldown = 0;
let enemySpawnEvent;
let bgMusic;
let shootSound;
let explodeSound;
let failSound;
let touchSound;  // <==== TAMBAHKAN INI
let isMusicMuted = false;
let isSfxMuted = false;
let musicButton;
let soundButton;
let currentWeapon = 1;
let weaponText;
let bg1, bg2, bg3;
let clouds;

const BULLET_COOLDOWN_MAX = 10;

// Asset keys sesuai dengan file gambar Anda
const Images = {
    player1: 'Pesawat1',
    player2: 'Pesawat2',
    enemy1: 'Musuh1',
    enemy2: 'Musuh2',
    enemy3: 'Musuh3',
    enemyBoss: 'MusuhBos',
    bullet: 'Peluru',
    explosion: 'EfekLedakan',
    title: 'Title',
    transition: 'Transisi',
    bg1: 'BG1',
    bg2: 'BG2',
    bg3: 'BG3',
    cloud: 'cloud',
    buttonPlay: 'ButtonPlay',
    buttonMusicOn: 'ButtonMusicOn',
    buttonMusicOff: 'ButtonMusicOff',
    buttonSoundOn: 'ButtonSoundOn',
    buttonSoundOff: 'ButtonSoundOff'
};

// Audio keys
const AUDIO = {
    shoot: 'fx_shoot',
    explode: 'fx_explode',
    fail: 'fx_fail',
    touch: 'fx_touch',
    win: 'fx_win',
    musicPlay: 'music_play',
    musicGameover: 'music_gameover'
};

// Fungsi PRELOAD
function preload() {
    // Load semua gambar
    this.load.image(Images.player1, 'images/Pesawat1.png');
    this.load.image(Images.player2, 'images/Pesawat2.png');
    this.load.image(Images.enemy1, 'images/Musuh1.png');
    this.load.image(Images.enemy2, 'images/Musuh2.png');
    this.load.image(Images.enemy3, 'images/Musuh3.png');
    this.load.image(Images.enemyBoss, 'images/MusuhBos.png');
    this.load.image(Images.bullet, 'images/Peluru.png');
    this.load.image(Images.explosion, 'images/EfekLedakan.png');
    this.load.image(Images.title, 'images/Title.png');
    this.load.image(Images.transition, 'images/Transisi.png');
    this.load.image(Images.bg1, 'images/BG1.png');
    this.load.image(Images.bg2, 'images/BG2.png');
    this.load.image(Images.bg3, 'images/BG3.png');
    this.load.image(Images.cloud, 'images/cloud.png');
    this.load.image(Images.buttonPlay, 'images/ButtonPlay.png');
    this.load.image(Images.buttonMusicOn, 'images/ButtonMusicOn.png');
    this.load.image(Images.buttonMusicOff, 'images/ButtonMusicOff.png');
    this.load.image(Images.buttonSoundOn, 'images/ButtonSoundOn.png');
    this.load.image(Images.buttonSoundOff, 'images/ButtonSoundOff.png');
    
    // ========== LOAD SEMUA AUDIO DENGAN 2 FORMAT ==========
    this.load.audio('fx_shoot', ['images/fx_shoot.mp3', 'images/fx_shoot.ogg']);
    this.load.audio('fx_explode', ['images/fx_explode.mp3', 'images/fx_explode.ogg']);
    this.load.audio('fx_fail', ['images/fx_fail.mp3', 'images/fx_fail.ogg']);
    this.load.audio('fx_touch', ['images/fx_touch.mp3', 'images/fx_touch.ogg']);
    this.load.audio('fx_win', ['images/fx_win.mp3', 'images/fx_win.ogg']);
    this.load.audio('music_menu', ['images/music_menu.mp3', 'images/music_menu.ogg']);
    this.load.audio('music_play', ['images/music_play.mp3', 'images/music_play.ogg']);
    this.load.audio('music_gameover', ['images/music_gameover.mp3', 'images/music_gameover.ogg']);
    
    // Loading bar
    let progressBar = this.add.graphics();
    let progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(240, 320, 520, 50);
    progressBox.lineStyle(2, 0xffffff, 1);
    progressBox.strokeRect(240, 320, 520, 50);
    
    let loadingText = this.add.text(500, 290, 'Loading Assets...', {
        fontSize: '24px',
        fill: '#ffffff',
        fontFamily: 'monospace'
    }).setOrigin(0.5);
    
    let percentText = this.add.text(500, 350, '0%', {
        fontSize: '18px',
        fill: '#ffffff',
        fontFamily: 'monospace'
    }).setOrigin(0.5);
    
    this.load.on('progress', (value) => {
        progressBar.clear();
        progressBar.fillStyle(0xffffff, 1);
        progressBar.fillRect(250, 330, 500 * value, 30);
        percentText.setText(Math.floor(value * 100) + '%');
    });
    
    this.load.on('complete', () => {
        progressBar.destroy();
        progressBox.destroy();
        loadingText.destroy();
        percentText.destroy();
    });
    
    // Tangani error loading (tetap jalan walau ada file hilang)
    this.load.on('loaderror', (fileObj) => {
        console.warn(`⚠️ File tidak ditemukan: ${fileObj.key}`);
    });
}

// Fungsi CREATE
function create() {
    gameOverFlag = false;
    score = 0;
    lives = 3;
    shootCooldown = 0;
    currentWeapon = 1;
    
    // Background parallax dengan 3 layer
    if (this.textures.exists(Images.bg1)) {
        bg1 = this.add.tileSprite(0, 0, 1000, 700, Images.bg1).setOrigin(0, 0);
        bg2 = this.add.tileSprite(0, 0, 1000, 700, Images.bg2).setOrigin(0, 0);
        bg3 = this.add.tileSprite(0, 0, 1000, 700, Images.bg3).setOrigin(0, 0);
        bg1.setAlpha(0.8);
        bg2.setAlpha(0.6);
        bg3.setAlpha(0.4);
    } else {
        // Fallback background bintang
        this.add.rectangle(500, 350, 1000, 700, 0x0a0a2a);
        for (let i = 0; i < 150; i++) {
            this.add.circle(
                Phaser.Math.Between(0, 1000),
                Phaser.Math.Between(0, 700),
                Phaser.Math.Between(1, 2),
                Phaser.Math.Between(0x888888, 0xffffff)
            ).setAlpha(Phaser.Math.Between(30, 100) / 100);
        }
    }
    
    // Awan bergerak
    if (this.textures.exists(Images.cloud)) {
        clouds = this.add.tileSprite(0, 0, 1000, 700, Images.cloud).setOrigin(0, 0);
        clouds.setAlpha(0.4);
    }
    
    // Player (gunakan Pesawat1)
    let playerTexture = this.textures.exists(Images.player1) ? Images.player1 : Images.player2;
    player = this.physics.add.sprite(500, 620, playerTexture);
    player.setCollideWorldBounds(true);
    player.setScale(0.6);
    player.body.setSize(40, 40);
    player.setDepth(10);
    
    // Animasi hover
    this.tweens.add({
        targets: player,
        y: { from: 620, to: 615 },
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
    });
    
    // Grup game objects
    bullets = this.physics.add.group();
    enemies = this.physics.add.group();
    
    // Input keyboard
    cursors = this.input.keyboard.createCursorKeys();
    const keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    const keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyA = keyA;
    this.keyD = keyD;
    
    // Tembak dengan mouse/touch
    this.input.on('pointerdown', (pointer) => {
        if (!gameOverFlag && pointer.leftButtonDown()) {
            shootBullet(this);
        }
    });
    
    // UI Text
    scoreText = this.add.text(20, 20, 'SCORE: 0', {
        fontSize: '28px',
        fontFamily: 'monospace',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 4
    }).setDepth(20);
    
    livesText = this.add.text(830, 20, 'LIVES: 3', {
        fontSize: '28px',
        fontFamily: 'monospace',
        fill: '#ff6666',
        stroke: '#000000',
        strokeThickness: 4
    }).setDepth(20);
    
    weaponText = this.add.text(20, 60, 'WEAPON: SINGLE', {
        fontSize: '16px',
        fontFamily: 'monospace',
        fill: '#88ff88',
        stroke: '#000000',
        strokeThickness: 2
    }).setDepth(20);
    
    // Tombol Music
    if (this.textures.exists(Images.buttonMusicOn)) {
        musicButton = this.add.image(920, 40, Images.buttonMusicOn)
            .setInteractive({ useHandCursor: true })
            .setScale(0.5);
    } else {
        musicButton = this.add.rectangle(920, 40, 30, 30, 0x66ff66)
            .setInteractive({ useHandCursor: true });
    }
    musicButton.setDepth(20);
    
    // Tombol Sound
    if (this.textures.exists(Images.buttonSoundOn)) {
        soundButton = this.add.image(960, 40, Images.buttonSoundOn)
            .setInteractive({ useHandCursor: true })
            .setScale(0.5);
    } else {
        soundButton = this.add.rectangle(960, 40, 30, 30, 0x66ff66)
            .setInteractive({ useHandCursor: true });
    }
    soundButton.setDepth(20);
    
    musicButton.on('pointerdown', () => toggleMusic(this));
    soundButton.on('pointerdown', () => toggleSound(this));
    
    // Hover effect
    [musicButton, soundButton].forEach(btn => {
        btn.on('pointerover', () => {
            if (btn.setScale) btn.setScale(0.55);
        });
        btn.on('pointerout', () => {
            if (btn.setScale) btn.setScale(0.5);
        });
    });
    
    // Collision: bullet vs enemy
    this.physics.add.overlap(bullets, enemies, (bullet, enemy) => {
        bullet.destroy();
        enemy.destroy();
        
        let points = 10;
        if (enemy.getData('type') === 'boss') points = 100;
        else if (enemy.getData('type') === 'elite') points = 30;
        
        score += points;
        scoreText.setText('SCORE: ' + score);
        
        // Efek ledakan
        if (this.textures.exists(Images.explosion)) {
            let explosionSprite = this.add.sprite(enemy.x, enemy.y, Images.explosion);
            explosionSprite.setScale(0.6);
            this.tweens.add({
                targets: explosionSprite,
                alpha: 0,
                scale: 1,
                duration: 200,
                onComplete: () => explosionSprite.destroy()
            });
        } else {
            let explosionCircle = this.add.circle(enemy.x, enemy.y, 15, 0xff6600);
            this.tweens.add({
                targets: explosionCircle,
                alpha: 0,
                scaleX: 2,
                scaleY: 2,
                duration: 150,
                onComplete: () => explosionCircle.destroy()
            });
        }
        
        if (explodeSound && !isSfxMuted) explodeSound.play();
        
        // Upgrade weapon setiap 200 poin
        if (score > 0 && score % 200 === 0 && currentWeapon < 3 && score < 1000) {
            upgradeWeapon(this);
        }
    });
    
    // Collision: player vs enemy
    this.physics.add.overlap(player, enemies, (playerObj, enemy) => {
        enemy.destroy();
        if (!gameOverFlag) {
            lives--;
            livesText.setText('LIVES: ' + lives);
            
            playerObj.setAlpha(0.5);
            this.time.delayedCall(150, () => playerObj.setAlpha(1));
            this.cameras.main.flash(200, 255, 0, 0);
            
            if (failSound && !isSfxMuted) failSound.play();
            
            if (lives <= 0) {
                gameOver(this);
            }
        }
    });
    
    // Spawn enemies
    enemySpawnEvent = this.time.addEvent({
        delay: 800,
        callback: () => spawnEnemy(this),
        callbackScope: this,
        loop: true
    });
    
    // Inisialisasi audio
    if (this.cache.audio.exists(AUDIO.shoot)) {
        shootSound = this.sound.add(AUDIO.shoot, { volume: 0.3 });
    }
    if (this.cache.audio.exists(AUDIO.explode)) {
        explodeSound = this.sound.add(AUDIO.explode, { volume: 0.4 });
    }
    if (this.cache.audio.exists(AUDIO.fail)) {
        failSound = this.sound.add(AUDIO.fail, { volume: 0.5 });
    }
    if (this.cache.audio.exists(AUDIO.touch)) {
        touchSound = this.sound.add(AUDIO.touch, { volume: 0.3 });  // <==== TAMBAHKAN INI
    }
    if (this.cache.audio.exists(AUDIO.musicPlay)) {
        bgMusic = this.sound.add(AUDIO.musicPlay, { loop: true, volume: 0.5 });
        if (!isMusicMuted) bgMusic.play();
    }
}

function upgradeWeapon(scene) {
    if (currentWeapon < 3) {
        currentWeapon++;
        let weaponName = currentWeapon === 1 ? 'SINGLE' : (currentWeapon === 2 ? 'DOUBLE' : 'TRIPLE');
        weaponText.setText('WEAPON: ' + weaponName);
        
        let upgradeText = scene.add.text(500, 300, 'WEAPON UPGRADED!', {
            fontSize: '24px',
            fill: '#ffff00',
            fontFamily: 'monospace',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        scene.tweens.add({
            targets: upgradeText,
            alpha: 0,
            y: 250,
            duration: 1000,
            onComplete: () => upgradeText.destroy()
        });
    }
}

function shootBullet(scene) {
    if (gameOverFlag) return;
    
    if (!scene.textures.exists(Images.bullet)) return;
    
    if (currentWeapon === 1) {
        let bullet = bullets.create(player.x, player.y - 25, Images.bullet);
        bullet.setScale(0.6);
        bullet.setVelocityY(-550);
        bullet.body.setSize(8, 16);
    } else if (currentWeapon === 2) {
        let bullet1 = bullets.create(player.x - 15, player.y - 20, Images.bullet);
        let bullet2 = bullets.create(player.x + 15, player.y - 20, Images.bullet);
        bullet1.setScale(0.5).setVelocityY(-550);
        bullet2.setScale(0.5).setVelocityY(-550);
    } else if (currentWeapon === 3) {
        let bullet1 = bullets.create(player.x - 18, player.y - 20, Images.bullet);
        let bullet2 = bullets.create(player.x, player.y - 28, Images.bullet);
        let bullet3 = bullets.create(player.x + 18, player.y - 20, Images.bullet);
        bullet1.setScale(0.5).setVelocityY(-550);
        bullet2.setScale(0.6).setVelocityY(-600);
        bullet3.setScale(0.5).setVelocityY(-550);
    }
    
    if (shootSound && !isSfxMuted) {
        shootSound.play();
    }
}

function spawnEnemy(scene) {
    if (gameOverFlag) return;
    const MaxEnemies = 4;
    if (enemies.getChildren().length >= MaxEnemies) return;
    let enemyType;
    let velocityY = Phaser.Math.Between(150, 250);
    let scale = 0.5;
    let points = 10;
    
    let rand = Math.random();
    
    if (score > 800 && Math.random() < 0.1) {
        enemyType = Images.enemyBoss;
        scale = 0.9;
        velocityY = 100;
        points = 100;
    } else if (score > 400 && rand < 0.2) {
        enemyType = Images.enemy3;
        scale = 0.75;
        velocityY = Phaser.Math.Between(120, 200);
        points = 30;
    } else if (rand < 0.5) {
        enemyType = Images.enemy1;
    } else {
        enemyType = Images.enemy2;
    }
    
    if (!scene.textures.exists(enemyType)) return;
    
    let x = Phaser.Math.Between(40, 960);
    let enemy = enemies.create(x, -40, enemyType);
    enemy.setScale(scale);
    enemy.setVelocityY(velocityY);
    enemy.body.setSize(35, 35);
    enemy.setData('type', points === 100 ? 'boss' : (points === 30 ? 'elite' : 'normal'));
}

// ========== GAME OVER FUNCTION YANG DIPERBAIKI ==========
function gameOver(scene) {
    if (gameOverFlag) return;
    gameOverFlag = true;
    
    // Hentikan spawn musuh
    if (enemySpawnEvent) enemySpawnEvent.remove();
    
    // Hentikan background music
    if (bgMusic) {
        bgMusic.stop();
    }
    
    // Mainkan suara game over
    if (failSound && !isSfxMuted) {
        failSound.play();
    }
    
    // Buat panel game over yang lebih menarik
    const panelWidth = 500;
    const panelHeight = 350;
    const panelX = 500;
    const panelY = 350;
    
    // Background panel
    const panelBg = scene.add.rectangle(panelX, panelY, panelWidth, panelHeight, 0x000000, 0.92);
    panelBg.setStrokeStyle(4, 0xff3333, 1);
    panelBg.setDepth(100);
    panelBg.setAlpha(0);
    scene.tweens.add({
        targets: panelBg,
        alpha: 1,
        duration: 300,
        ease: 'Power2'
    });
    
    // Teks GAME OVER
    const gameOverText = scene.add.text(panelX, panelY - 120, 'GAME OVER', {
        fontSize: '56px',
        fontFamily: 'monospace',
        fill: '#ff3300',
        stroke: '#ffffff',
        strokeThickness: 6,
        align: 'center'
    }).setOrigin(0.5).setDepth(101);
    gameOverText.setAlpha(0);
    
    // Teks FINAL SCORE
    const finalScoreText = scene.add.text(panelX, panelY - 40, 'FINAL SCORE', {
        fontSize: '24px',
        fontFamily: 'monospace',
        fill: '#ffffaa',
        stroke: '#000000',
        strokeThickness: 3,
        align: 'center'
    }).setOrigin(0.5).setDepth(101);
    finalScoreText.setAlpha(0);
    
    // Angka skor dengan animasi hitung
    const scoreCounter = scene.add.text(panelX, panelY + 10, '0', {
        fontSize: '52px',
        fontFamily: 'monospace',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 5,
        align: 'center',
        fontWeight: 'bold'
    }).setOrigin(0.5).setDepth(101);
    scoreCounter.setAlpha(0);
    
    // Tombol RESTART
    let restartBtn;
    if (scene.textures.exists(Images.buttonPlay)) {
        restartBtn = scene.add.image(panelX, panelY + 110, Images.buttonPlay)
            .setInteractive({ useHandCursor: true })
            .setScale(0.7)
            .setDepth(101);
    } else {
        restartBtn = scene.add.rectangle(panelX, panelY + 110, 180, 55, 0x44ff44)
            .setInteractive({ useHandCursor: true })
            .setDepth(101);
        restartBtn.setStrokeStyle(2, 0xffffff, 1);
        scene.add.text(panelX, panelY + 110, 'RESTART GAME', {
            fontSize: '20px',
            fontFamily: 'monospace',
            fill: '#000000',
            fontWeight: 'bold'
        }).setOrigin(0.5).setDepth(102);
    }
    restartBtn.setAlpha(0);
    
    // Hover effect tombol
    restartBtn.on('pointerover', () => {
        if (restartBtn.setScale) restartBtn.setScale(0.75);
        else restartBtn.setFillStyle(0x66ff66);
    });
    restartBtn.on('pointerout', () => {
        if (restartBtn.setScale) restartBtn.setScale(0.7);
        else restartBtn.setFillStyle(0x44ff44);
    });
    
    // Fungsi restart
    restartBtn.on('pointerdown', () => {
        if (touchSound && !isSfxMuted) {
            touchSound.play();
        }
        scene.scene.restart();
    });
    
    // Animasi fade in semua elemen
    scene.tweens.add({
        targets: [gameOverText, finalScoreText, scoreCounter, restartBtn],
        alpha: 1,
        duration: 400,
        delay: 200,
        ease: 'Power2'
    });
    
    // Animasi hitung skor (dari 0 ke score akhir)
    let currentScore = 0;
    const targetScore = score;
    const duration = 1000;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = targetScore / steps;
    
    const interval = setInterval(() => {
        currentScore += increment;
        if (currentScore >= targetScore) {
            currentScore = targetScore;
            scoreCounter.setText(targetScore.toString());
            clearInterval(interval);
        } else {
            scoreCounter.setText(Math.floor(currentScore).toString());
        }
    }, stepTime);
    
    // Efek partikel (bintang berjatuhan)
    const particles = scene.add.particles(panelX, panelY - 80, null, {
        speed: { min: 20, max: 80 },
        angle: { min: 80, max: 100 },
        scale: { start: 0.4, end: 0 },
        lifespan: 1500,
        frequency: 80,
        tint: [0xff3333, 0xff6600, 0xffaa00, 0xffff00]
    });
    particles.setDepth(99);
    
    // Hentikan partikel setelah 2 detik
    scene.time.delayedCall(2500, () => {
        if (particles) particles.destroy();
    });
}

function toggleMusic(scene) {
    isMusicMuted = !isMusicMuted;
    if (bgMusic) {
        if (isMusicMuted) bgMusic.pause();
        else bgMusic.resume();
    }
    
    if (scene.textures.exists(isMusicMuted ? Images.buttonMusicOff : Images.buttonMusicOn)) {
        musicButton.setTexture(isMusicMuted ? Images.buttonMusicOff : Images.buttonMusicOn);
    }
}

function toggleSound(scene) {
    isSfxMuted = !isSfxMuted;
    
    if (scene.textures.exists(isSfxMuted ? Images.buttonSoundOff : Images.buttonSoundOn)) {
        soundButton.setTexture(isSfxMuted ? Images.buttonSoundOff : Images.buttonSoundOn);
    }
}

// Fungsi UPDATE
function update() {
    if (gameOverFlag) return;
    
    // Gerakan player
    let speed = 380;
    if (cursors.left.isDown || this.keyA.isDown) {
        player.setVelocityX(-speed);
    } else if (cursors.right.isDown || this.keyD.isDown) {
        player.setVelocityX(speed);
    } else {
        player.setVelocityX(0);
    }
    
    // Batasi posisi
    if (player.x < 35) player.x = 35;
    if (player.x > 965) player.x = 965;
    
    // Menembak dengan space
    if (cursors.space.isDown && shootCooldown <= 0) {
        shootBullet(this);
        shootCooldown = BULLET_COOLDOWN_MAX;
    }
    
    if (shootCooldown > 0) shootCooldown--;
    
    // Animasi background parallax
    if (bg1) {
        bg1.tilePositionY += 0.5;
        bg2.tilePositionY += 1;
        bg3.tilePositionY += 1.5;
    }
    if (clouds) {
        clouds.tilePositionX += 0.3;
    }
    
    // Hapus objek di luar layar
    bullets.getChildren().forEach(bullet => {
        if (bullet.y < -50 || bullet.y > 750) bullet.destroy();
    });
    
    enemies.getChildren().forEach(enemy => {
        if (enemy.y > 750) {
            enemy.destroy();
            if (!gameOverFlag) {
                lives--;
                livesText.setText('LIVES: ' + lives);
                if (lives <= 0) gameOver(this);
                else this.cameras.main.flash(150, 100, 0, 0);
            }
        }
    });
    
    // Update warna lives
    if (lives === 2) livesText.setColor('#ffaa66');
    else if (lives === 1) livesText.setColor('#ff3333');
    else livesText.setColor('#ff6666');
}

// Start game
window.onload = () => {
    new Phaser.Game(config);
};