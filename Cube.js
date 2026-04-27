class Cube {
    constructor() {
        this.type = 'cube';
        //this.position = [0.0, 0.0, 0.0];
        this.color = [1.0, 1.0, 1.0, 1.0];
        //this.size = 5.0;
        //this.segments = 10;
        this.matrix = new Matrix4();
    }

    render() {
        //get all info from point
        //var xy = this.position
        var rgba = this.color
        //var size = this.size

        // Pass the color of a point to u_FragColor variable
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

        // pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);

        // front of cube
        drawTriangle3D([0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 0.0, 0.0,])
        drawTriangle3D([0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0,])

        // faking light by altering for top
        let shadeVal = .9
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);

        // top of cube
        drawTriangle3D([0.0, 1.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 1.0,])
        drawTriangle3D([0.0, 1.0, 0.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.0,])

        // back of cube
        shadeVal = 0.7;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3D([0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 1.0, 1.0, 1.0]);
        drawTriangle3D([0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 0.0, 1.0, 1.0]);

        // left of cube
        shadeVal = 0.8;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3D([0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 0.0]);
        drawTriangle3D([0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 1.0]);

        // right of cube
        shadeVal = 0.6;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3D([1.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 1.0, 1.0]);
        drawTriangle3D([1.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 0.0, 1.0]);

        // bottom of cube
        shadeVal = 0.5;
        gl.uniform4f(u_FragColor, rgba[0] * shadeVal, rgba[1] * shadeVal, rgba[2] * shadeVal, rgba[3]);
        drawTriangle3D([0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 0.0]);
        drawTriangle3D([0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0]);
    }
}