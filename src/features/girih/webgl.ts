/**
 * Minimal WebGL2 plumbing: shader compilation, program linking and typed
 * uniform lookup. No rendering policy lives here.
 */

export type UniformLocations<Name extends string> = Readonly<
  Record<Name, WebGLUniformLocation | null>
>;

function shaderLabel(gl: WebGL2RenderingContext, type: number): string {
  return type === gl.VERTEX_SHADER ? "vertex" : "fragment";
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const label = shaderLabel(gl, type);
  const shader = gl.createShader(type);
  if (!shader) throw new Error(`createShader(${label}) returned null`);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || "no info log";
    gl.deleteShader(shader);
    throw new Error(`${label} shader compile failed: ${log}`);
  }
  return shader;
}

/**
 * Compiles and links a program. Throws a descriptive Error on failure and
 * releases every GL object it created along the way.
 */
export function createProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  let fragment: WebGLShader;
  try {
    fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  } catch (error) {
    gl.deleteShader(vertex);
    throw error;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    throw new Error("createProgram returned null");
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  // Shaders are flagged for deletion; GL frees them with the program.
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || "no info log";
    gl.deleteProgram(program);
    throw new Error(`Program link failed: ${log}`);
  }
  return program;
}

/**
 * Looks up uniform locations keyed by name. A null location means the uniform
 * is absent or optimised out by the driver; `gl.uniform*` ignores null.
 */
export function getUniforms<const Names extends readonly string[]>(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  names: Names,
): UniformLocations<Names[number]> {
  const locations: Partial<Record<Names[number], WebGLUniformLocation | null>> = {};
  for (const name of names as readonly Names[number][]) {
    locations[name] = gl.getUniformLocation(program, name);
  }
  return locations as UniformLocations<Names[number]>;
}
