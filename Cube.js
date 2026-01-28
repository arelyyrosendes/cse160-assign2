let g_cubeVBO = null;
let g_cubeVertexCount = 0;

function initCubeBuffer(gl) {
  if (g_cubeVBO) return;

  const v = new Float32Array([
    // Front
    -0.5,-0.5,0.5,  0.5,-0.5,0.5,  0.5,0.5,0.5,
    -0.5,-0.5,0.5,  0.5,0.5,0.5,  -0.5,0.5,0.5,
    // Back
    -0.5,-0.5,-0.5, -0.5,0.5,-0.5, 0.5,0.5,-0.5,
    -0.5,-0.5,-0.5, 0.5,0.5,-0.5,  0.5,-0.5,-0.5,
    // Left
    -0.5,-0.5,-0.5, -0.5,-0.5,0.5, -0.5,0.5,0.5,
    -0.5,-0.5,-0.5, -0.5,0.5,0.5,  -0.5,0.5,-0.5,
    // Right
     0.5,-0.5,-0.5, 0.5,0.5,-0.5,  0.5,0.5,0.5,
     0.5,-0.5,-0.5, 0.5,0.5,0.5,   0.5,-0.5,0.5,
    // Top
    -0.5,0.5,-0.5,  -0.5,0.5,0.5,  0.5,0.5,0.5,
    -0.5,0.5,-0.5,   0.5,0.5,0.5,  0.5,0.5,-0.5,
    // Bottom
    -0.5,-0.5,-0.5, 0.5,-0.5,-0.5, 0.5,-0.5,0.5,
    -0.5,-0.5,-0.5, 0.5,-0.5,0.5, -0.5,-0.5,0.5,
  ]);

  g_cubeVertexCount = v.length / 3;

  g_cubeVBO = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, g_cubeVBO);
  gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
}

function drawCube(gl, a_Position, u_ModelMatrix, u_FragColor, M, rgba) {
  gl.uniformMatrix4fv(u_ModelMatrix, false, M.elements);
  gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

  gl.bindBuffer(gl.ARRAY_BUFFER, g_cubeVBO);
  gl.vertexAttribPointer(a_Position, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Position);

  gl.drawArrays(gl.TRIANGLES, 0, g_cubeVertexCount);
}
