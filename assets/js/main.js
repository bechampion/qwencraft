// QwenCraft - Web Minecraft Clone
// Main JavaScript Engine

let scene, camera, renderer;
let blocks = [];
let player = {
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    onGround: false
};

// Block types
const BLOCK_TYPES = {
    AIR: 0,
    DIRT: 1,
    STONE: 2,
    WOOD: 3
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
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x606060);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(100, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Create world
    createWorld();
    
    // Add event listeners
    setupEventListeners();
    
    // Start animation loop
    animate();
}

// Create initial world
function createWorld() {
    // Create ground
    for (let x = -10; x < 10; x++) {
        for (let z = -10; z < 10; z++) {
            if (Math.random() > 0.7) {
                createBlock(x, 0, z, BLOCK_TYPES.DIRT);
            } else {
                createBlock(x, 0, z, BLOCK_TYPES.STONE);
            }
        }
    }
    
    // Add some trees
    for (let i = 0; i < 5; i++) {
        const x = Math.floor(Math.random() * 16) - 8;
        const z = Math.floor(Math.random() * 16) - 8;
        createTree(x, 0, z);
    }
}

// Create a block
function createBlock(x, y, z, type) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    
    // Set different colors for different block types
    let color;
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
        default:
            color = 0xffffff; // White (for air)
    }
    
    const material = new THREE.MeshLambertMaterial({ color: color });
    const block = new THREE.Mesh(geometry, material);
    
    block.position.set(x, y, z);
    block.castShadow = true;
    block.receiveShadow = true;
    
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
    createBlock(x, y + 1, z, BLOCK_TYPES.WOOD);
    
    // Leaves
    for (let i = -2; i <= 2; i++) {
        for (let j = -2; j <= 2; j++) {
            for (let k = -2; k <= 2; k++) {
                if (Math.sqrt(i*i + j*j + k*k) < 2.5) {
                    createBlock(x + i, y + 2 + j, z + k, BLOCK_TYPES.DIRT);
                }
            }
        }
    }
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
        // In a real implementation, we would raycast to find block interaction
        console.log("Block interaction would occur here in a full implementation");
    } else {
        // Request pointer lock on initial click
        document.getElementById('game-canvas').requestPointerLock();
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
}

// Start the game when page loads
window.onload = init;