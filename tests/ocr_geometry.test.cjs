const {test}=require('node:test');const assert=require('node:assert/strict');const {ocrCropGeometry:g}=require('../ocr-capture.js');
test('crop accounts for high DPI and zoom',()=>assert.deepEqual(g({x:10,y:20,width:100,height:50},{width:1000,height:800},2000,1600),{x:20,y:40,w:200,h:100,outW:200,outH:100}));
test('large image is scaled while maintaining aspect ratio',()=>assert.deepEqual(g({x:0,y:0,width:2000,height:1000},{width:2000,height:1000},4000,2000),{x:0,y:0,w:4000,h:2000,outW:2400,outH:1200}));
test('invalid or offscreen crop rejected',()=>{assert.throws(()=>g({x:990,y:20,width:100,height:50},{width:1000,height:800},2000,1600));assert.throws(()=>g({x:0,y:0,width:3,height:50},{width:1000,height:800},2000,1600));});
