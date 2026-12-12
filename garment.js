      function drawCustomColorShirt(targetCtx, hexColor, rear=false) {
        // Soft studio backdrop
        const bgGrad = targetCtx.createRadialGradient(512, 460, 120, 512, 512, 740);
        bgGrad.addColorStop(0, "#f1f5f9");
        bgGrad.addColorStop(1, "#dfe5ec");
        targetCtx.fillStyle = bgGrad;
        targetCtx.fillRect(0, 0, 1024, 1024);

        targetCtx.save();
        // Drop shadow under garment
        targetCtx.shadowColor = "rgba(15, 23, 42, 0.22)";
        targetCtx.shadowBlur = 32;
        targetCtx.shadowOffsetX = 0;
        targetCtx.shadowOffsetY = 18;

        // T-shirt silhouette path
        const shirtPath = new Path2D(
          (rear ? "M390 142 Q512 151 634 142 " : "M 390 142 C 430 185, 594 185, 634 142 ") +
          "L 745 186 L 892 330 L 802 438 L 728 370 L 732 878 " +
          "C 732 888, 724 894, 712 894 L 312 894 C 300 894, 292 888, 292 878 " +
          "L 296 370 L 222 438 L 132 330 L 279 186 Z"
        );
        targetCtx.fillStyle = hexColor;
        targetCtx.fill(shirtPath);
        targetCtx.restore();

        // Clip inside shirt to add realistic fabric folds, collar ribbing, and lighting
        targetCtx.save();
        targetCtx.clip(shirtPath);

        // Side & bottom natural cotton shading
        const torsoShade = targetCtx.createLinearGradient(280, 0, 744, 0);
        torsoShade.addColorStop(0, "rgba(0,0,0,0.16)");
        torsoShade.addColorStop(0.18, "rgba(255,255,255,0.06)");
        torsoShade.addColorStop(0.5, "rgba(255,255,255,0.10)");
        torsoShade.addColorStop(0.82, "rgba(0,0,0,0.04)");
        torsoShade.addColorStop(1, "rgba(0,0,0,0.18)");
        targetCtx.fillStyle = torsoShade;
        targetCtx.fillRect(100, 120, 824, 800);

        // Subtle vertical drape folds
        const folds = [
          { x: 375, w: 38, a: 0.08 },
          { x: 485, w: 52, a: 0.06 },
          { x: 615, w: 40, a: 0.09 }
        ];
        folds.forEach(f => {
          const fg = targetCtx.createLinearGradient(f.x - f.w, 0, f.x + f.w, 0);
          fg.addColorStop(0, "rgba(0,0,0,0)");
          fg.addColorStop(0.45, `rgba(0,0,0,${f.a})`);
          fg.addColorStop(0.65, "rgba(255,255,255,0.05)");
          fg.addColorStop(1, "rgba(0,0,0,0)");
          targetCtx.fillStyle = fg;
          targetCtx.fillRect(f.x - f.w, 240, f.w * 2, 660);
        });

        if(rear){
          rearSeam(targetCtx,390,634,142,9)
        }else{
        // Inner neck & collar ribbing
        targetCtx.beginPath();
        targetCtx.moveTo(390, 142);
        targetCtx.bezierCurveTo(430, 185, 594, 185, 634, 142);
        targetCtx.bezierCurveTo(600, 222, 424, 222, 390, 142);
        targetCtx.fillStyle = "rgba(0,0,0,0.28)";
        targetCtx.fill();

        targetCtx.beginPath();
        targetCtx.moveTo(378, 146);
        targetCtx.bezierCurveTo(426, 232, 598, 232, 646, 146);
        targetCtx.lineWidth = 22;
        targetCtx.strokeStyle = "rgba(255,255,255,0.09)";
        targetCtx.stroke();

        }
        // Sleeve seam lines
        targetCtx.strokeStyle = "rgba(0,0,0,0.14)";
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.moveTo(279, 186);
        targetCtx.lineTo(296, 370);
        targetCtx.moveTo(745, 186);
        targetCtx.lineTo(728, 370);
        targetCtx.stroke();

        targetCtx.restore();
      }


function rearSeam(g,left,right,top,depth){
  g.save()
  for(const [offset,width,color] of [[22,5,'#0001'],[21,1.5,'#0003'],[19,1,'#fff3'],[16,1,'#0002']]){
    g.beginPath()
    g.moveTo(left-12,top+offset-6)
    g.quadraticCurveTo(512,top+depth+offset+9,right+12,top+offset-6)
    g.strokeStyle=color
    g.lineWidth=width
    if(offset===16)g.setLineDash([2,2])
    g.stroke()
  }
  g.restore()
}

// Render a shallow back collar from the fabric below the front neckline.
function drawStudioBack(g,photo,black){
  const [left,right,y,depth]=black?[441,583,183,36]:[426,598,127,42]
  const patch=surface(),p=patch.getContext('2d')
  p.drawImage(photo,340,310,344,200,340,y,344,200)
  p.globalCompositeOperation='destination-in'
  const mask=p.createRadialGradient(512,y+34,black?92:113,512,y+34,black?139:161)
  mask.addColorStop(0,'white');mask.addColorStop(1,'transparent')
  p.fillStyle=mask;p.fillRect(0,0,1024,1024)
  g.save()
  g.beginPath()
  g.moveTo(340,y+32);g.lineTo(left,y)
  g.quadraticCurveTo(512,y+depth,right,y)
  g.lineTo(684,y+36);g.lineTo(684,y+200);g.lineTo(340,y+200)
  g.clip();g.drawImage(patch,0,0)
  rearSeam(g,left,right,y,depth)
  g.restore()
}
