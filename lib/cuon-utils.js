// Minimal subset of the CUON utils used by CSE160 demos.
// Provides initShaders(gl, vSource, fSource) to compile/link and bind a program.

function loadShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  const ok = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
  if (!ok) {
    console.error("Shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function initShaders(gl, vshaderSource, fshaderSource) {
  const vshader = loadShader(gl, gl.VERTEX_SHADER, vshaderSource);
  const fshader = loadShader(gl, gl.FRAGMENT_SHADER, fshaderSource);
  if (!vshader || !fshader) return false;

  const program = gl.createProgram();
  if (!program) return false;

  gl.attachShader(program, vshader);
  gl.attachShader(program, fshader);
  gl.linkProgram(program);

  const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
  if (!linked) {
    console.error("Program link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    gl.deleteShader(vshader);
    gl.deleteShader(fshader);
    return false;
  }

  gl.useProgram(program);
  gl.program = program; // match CUON convention
  return true;
}
