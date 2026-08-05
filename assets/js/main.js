// QwenCraft - Web Minecraft Clone
// Main JavaScript Engine

let scene, camera, renderer;
let blocks = [];
let player = {
    position: { x: 0, y: 10, z: 0 },
    rotation: { x: 0, y: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    onGround: false,
    health: 20
};

// Enemy types
const ENEMY_TYPES = {
    ZOMBIE: 1,
    SKELETON: 2
};

// Block types with better textures
const BLOCK_TYPES = {
    AIR: 0,
    DIRT: 1,
    STONE: 2,
    WOOD: 3,
    LEAVES: 4,
    WATER: 5
};

let enemies = [];
let enemySpawnTimer = 0;

// Initialize the game
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue
    
    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 10, 0);
    
    // Create renderer
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x606060);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(100, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Create water
    const waterGeometry = new THREE.PlaneGeometry(100, 100);
    const waterMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x0000ff,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
    });
    const water = new THREE.Mesh(waterGeometry, waterMaterial);
    water.position.y = -0.5;
    water.rotation.x = Math.PI / 2;
    scene.add(water);
    
    // Create world
    createWorld();
    
    // Add event listeners
    setupEventListeners();
    
    // Start animation loop
    animate();
}

// Create initial world
function createWorld() {
    // Create ground layer
    for (let x = -15; x < 15; x++) {
        for (let z = -15; z < 15; z++) {
            if (Math.random() > 0.7) {
                createBlock(x, 0, z, BLOCK_TYPES.DIRT);
            } else {
                createBlock(x, 0, z, BLOCK_TYPES.STONE);
            }
            
            // Add some height variation
            if (Math.random() > 0.95) {
                createBlock(x, 1, z, BLOCK_TYPES.DIRT);
            }
        }
    }
    
    // Add some trees
    for (let i = 0; i < 8; i++) {
        const x = Math.floor(Math.random() * 24) - 12;
        const z = Math.floor(Math.random() * 24) - 12;
        createTree(x, 0, z);
    }
    
    // Add some ores
    for (let i = 0; i < 20; i++) {
        const x = Math.floor(Math.random() * 30) - 15;
        const z = Math.floor(Math.random() * 30) - 15;
        if (Math.random() > 0.9) {
            createBlock(x, 0, z, BLOCK_TYPES.STONE);
        }
    }
    
    // Add some initial enemies
    for (let i = 0; i < 3; i++) {
        spawnEnemy();
    }
}

// Create a block
function createBlock(x, y, z, type) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    
    // Set different colors/properties for different block types
    let color, material;
    switch (type) {
        case BLOCK_TYPES.DIRT:
            color = 0x8B4513; // Brown
            break;
        case BLOCK_TYPES.STONE:
            color = 0x808080; // Gray
            break;
        case BLOCK_TYPES.WOOD:
            color = 0x8B4513; // Brown
            break;
        case BLOCK_TYPES.LEAVES:
            color = 0x228B22; // Green
            break;
        case BLOCK_TYPES.WATER:
            color = 0x1E90FF; // Blue
            break;
        default:
            color = 0xffffff; // White (for air)
    }
    
    // For better visual representation, we'll use different materials
    if (type === BLOCK_TYPES.STONE) {
        material = new THREE.MeshLambertMaterial({ 
            color: color,
            wireframe: false
        });
    } else if (type === BLOCK_TYPES.DIRT) {
        material = new THREE.MeshLambertMaterial({ 
            color: color,
            wireframe: false
        });
    } else if (type === BLOCK_TYPES.WOOD) {
        material = new THREE.MeshLambertMaterial({ 
            color: color,
            wireframe: false
        });
    } else if (type === BLOCK_TYPES.LEAVES) {
        material = new THREE.MeshLambertMaterial({ 
            color: color,
            wireframe: false
        });
    } else {
        material = new THREE.MeshLambertMaterial({ 
            color: color,
            wireframe: false
        });
    }
    
    const block = new THREE.Mesh(geometry, material);
    
    block.position.set(x, y, z);
    block.castShadow = true;
    block.receiveShadow = true;
    block.userData = { type: type };
    
    scene.add(block);
    
    // Store block reference
    blocks.push({
        mesh: block,
        x: x,
        y: y,
        z: z,
        type: type
    });
    
    return block;
}

// Create a simple tree
function createTree(x, y, z) {
    // Trunk
    for (let i = 0; i < 4; i++) {
        if (i < 2) {
            createBlock(x, i, z, BLOCK_TYPES.WOOD);
        } else {
            createBlock(x, i, z, BLOCK_TYPES.DIRT);
        }
    }
    
    // Leaves (sphere)
    const leafGeometry = new THREE.SphereGeometry(2, 8, 8);
    const leafMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    const leaves = new THREE.Mesh(leafGeometry, leafMaterial);
    leaves.position.set(x, 4, z);
    leaves.castShadow = true;
    scene.add(leaves);
    
    // Store leaves reference
    blocks.push({
        mesh: leaves,
        x: x,
        y: 4,
        z: z,
        type: BLOCK_TYPES.LEAVES
    });
}

// Create an enemy
function createEnemy(x, y, z, type) {
    const enemyGeometry = new THREE.Group();
    
    switch (type) {
        case ENEMY_TYPES.ZOMBIE:
            // Zombie - simple cylinder with head and body
            // Body (cylinder)
            const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
            const bodyMaterial = new THREE.MeshLambertMaterial({ 
                color: 0x444444,
                wireframe: false
            });
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.position.y = 0.75;
            enemyGeometry.add(body);
            
            // Head (sphere)
            const headGeometry = new THREE.SphereGeometry(0.4, 16, 16);
            const headMaterial = new THREE.MeshLambertMaterial({ 
                color: 0x333333,
                wireframe: false
            });
            const head = new THREE.Mesh(headGeometry, headMaterial);
            head.position.y = 1.5;
            enemyGeometry.add(head);
            
            // Legs (simple cylinders)
            const leg1 = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.1, 0.8, 16),
                bodyMaterial
            );
            leg1.position.set(0.3, 0, 0.2);
            enemyGeometry.add(leg1);
            
            const leg2 = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.1, 0.8, 16),
                bodyMaterial
            );
            leg2.position.set(-0.3, 0, 0.2);
            enemyGeometry.add(leg2);
            
            break;
            
        case ENEMY_TYPES.SKELETON:
            // Skeleton - more detailed with bones
            // Body (cylinder)
            const bodyGeom = new THREE.CylinderGeometry(0.4, 0.4, 1, 16);
            const bodyMat = new THREE.MeshLambertMaterial({ 
                color: 0xcccccc,
                wireframe: false
            });
            const skeletonBody = new THREE.Mesh(bodyGeom, bodyMat);
            skeletonBody.position.y = 0.5;
            enemyGeometry.add(skeletonBody);
            
            // Head (sphere with bones)
            const headGeom = new THREE.SphereGeometry(0.3, 16, 16);
            const headMat = new THREE.MeshLambertMaterial({ 
                color: 0xdddddd,
                wireframe: false
            });
            const head = new THREE.Mesh(headGeom, headMat);
            head.position.y = 1.2;
            enemyGeometry.add(head);
            
            // Arms (simple cylinders)
            const arm1 = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.1, 0.8, 16),
                bodyMat
            );
            arm1.position.set(0.5, 0.5, 0);
            arm1.rotation.z = Math.PI/3;
            enemyGeometry.add(arm1);
            
            const arm2 = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.1, 0.8, 16),
                bodyMat
            );
            arm2.position.set(-0.5, 0.5, 0);
            arm2.rotation.z = -Math.PI/3;
            enemyGeometry.add(arm2);
            
            // Legs (cylinders)
            const leg1 = new THREE.Mesh(
                new THREE.CylinderGeometry(0.15, 0.15, 0.8, 16),
                bodyMat
            );
            leg1.position.set(0.3, 0, 0);
            enemyGeometry.add(leg1);
            
            const leg2 = new THREE.Mesh(
                new THREE.CylinderGeometry(0.15, 0.15, 0.8, 16),
                bodyMat
            );
            leg2.position.set(-0.3, 0, 0);
            enemyGeometry.add(leg2);
            
            break;
            
        default:
            // Default simple enemy
            const defaultGeom = new THREE.CylinderGeometry(0.5, 0.5, 1.5, 16);
            const defaultMaterial = new THREE.MeshLambertMaterial({ 
                color: 0x444444,
                wireframe: false
            });
            const defaultEnemy = new THREE.Mesh(defaultGeom, defaultMaterial);
            enemyGeometry.add(defaultEnemy);
    }
    
    // Position enemy (on ground level)
    enemyGeometry.position.set(x, 0.75, z); // 0.75 because height is 1.5 (half on the ground)
    enemyGeometry.castShadow = true;
    enemyGeometry.receiveShadow = true;
    enemyGeometry.userData = { 
        type: type, 
        health: 20,
        speed: 0.03 + Math.random() * 0.02,
        lastAttack: 0
    };
    
    scene.add(enemyGeometry);
    
    // Store enemy reference
    enemies.push({
        mesh: enemyGeometry,
        x: x,
        y: 0.75,
        z: z,
        type: type,
        health: 20,
        speed: 0.03 + Math.random() * 0.02,
        lastAttack: 0
    });
    
    return enemyGeometry;
}

// Spawn an enemy at a random location
function spawnEnemy() {
    // Spawn enemies at random locations around the player
    const angle = Math.random() * Math.PI * 2;
    const distance = 15 + Math.random() * 10; // 15-25 units from player
    
    const x = player.position.x + Math.cos(angle) * distance;
    const z = player.position.z + Math.sin(angle) * distance;
    
    const enemyType = Math.random() > 0.7 ? ENEMY_TYPES.SKELETON : ENEMY_TYPES.ZOMBIE;
    createEnemy(x, 0.75, z, enemyType);
}

// Set up event listeners
function setupEventListeners() {
    // Window resize
    window.addEventListener('resize', onWindowResize, false);
    
    // Mouse movement for looking around
    document.addEventListener('mousemove', onMouseMove, false);
    
    // Click to break/place blocks
    document.addEventListener('click', onMouseClick, false);
    
    // Keyboard controls
    document.addEventListener('keydown', onKeyDown, false);
    document.addEventListener('keyup', onKeyUp, false);
    
    // Pointer lock for mouse look
    document.getElementById('game-canvas').addEventListener('click', function() {
        if (!document.pointerLockElement) {
            this.requestPointerLock();
        }
    });
}

// Handle window resize
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Handle mouse movement
function onMouseMove(event) {
    // Only process if mouse is locked
    if (document.pointerLockElement === document.getElementById('game-canvas')) {
        player.rotation.y -= event.movementX * 0.002;
        player.rotation.x -= event.movementY * 0.002;
        
        // Limit vertical rotation to prevent flipping
        player.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, player.rotation.x));
    }
}

// Handle mouse click
function onMouseClick() {
    if (document.pointerLockElement === document.getElementById('game-canvas')) {
        console.log("Block interaction would occur here in a full implementation");
    }
}

// Handle keyboard input
function onKeyDown(event) {
    switch (event.key.toLowerCase()) {
        case 'w':
            player.velocity.z = -0.2;
            break;
        case 's':
            player.velocity.z = 0.2;
            break;
        case 'a':
            player.velocity.x = -0.2;
            break;
        case 'd':
            player.velocity.x = 0.2;
            break;
        case ' ':
            if (player.onGround) {
                player.velocity.y = 0.5;
                player.onGround = false;
            }
            break;
    }
}

function onKeyUp(event) {
    switch (event.key.toLowerCase()) {
        case 'w':
        case 's':
            player.velocity.z = 0;
            break;
        case 'a':
        case 'd':
            player.velocity.x = 0;
            break;
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    updatePlayer();
    updateEnemies();
    updateCamera();
    
    // Render scene
    renderer.render(scene, camera);
}

// Update player position and physics
function updatePlayer() {
    // Apply gravity
    if (!player.onGround) {
        player.velocity.y -= 0.02;
    }
    
    // Update position based on velocity
    player.position.x += player.velocity.x;
    player.position.y += player.velocity.y;
    player.position.z += player.velocity.z;
    
    // Ground collision - simple approach
    if (player.position.y < 0) {
        player.position.y = 0;
        player.velocity.y = 0;
        player.onGround = true;
    }
    
    // Update camera position to match player
    updateCamera();
}

// Update enemies
function updateEnemies() {
    enemySpawnTimer++;
    
    // Spawn new enemies occasionally
    if (enemySpawnTimer > 300) { // Every 5 seconds at 60fps
        spawnEnemy();
        enemySpawnTimer = 0;
    }
    
    // Update existing enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        
        // Move towards player
        const dx = player.position.x - enemy.x;
        const dz = player.position.z - enemy.z;
        const distance = Math.sqrt(dx * dx + dz * dz);
        
        if (distance > 0.5) {
            // Normalize and move
            const speed = enemy.speed;
            enemy.x += (dx / distance) * speed;
            enemy.z += (dz / distance) * speed;
            
            // Update enemy position in scene
            enemy.mesh.position.x = enemy.x;
            enemy.mesh.position.z = enemy.z;
        } else {
            // Close enough to attack
            if (Date.now() - enemy.lastAttack > 1000) { // Attack once per second
                player.health -= 1;
                document.getElementById('health-fill').style.width = player.health + '%';
                document.getElementById('health-text').textContent = 'Health: ' + player.health;
                enemy.lastAttack = Date.now();
                
                if (player.health <= 0) {
                    alert('Game Over! You were defeated by an enemy.');
                    location.reload(); // Restart game
                }
            }
        }
    }
}

// Update camera position based on player
function updateCamera() {
    camera.position.x = player.position.x;
    camera.position.y = player.position.y + 1.6; // Eye level
    camera.position.z = player.position.z;
    
    // Apply rotation (horizontal)
    camera.rotation.y = player.rotation.y;
    
    // Apply vertical rotation
    camera.rotation.x = player.rotation.x;
}

// Start the game when page loads
window.onload = init;