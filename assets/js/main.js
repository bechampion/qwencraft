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

// Block types with better textures
const BLOCK_TYPES = {
    AIR: 0,
    DIRT: 1,
    STONE: 2,
    WOOD: 3,
    LEAVES: 4,
    WATER: 5
};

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