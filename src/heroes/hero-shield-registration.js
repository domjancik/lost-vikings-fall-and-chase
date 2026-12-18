import {native85ShieldPose} from './native85-registration.js?v=orbit121';
import {imagegen88ShieldPose} from './imagegen88-registration.js?v=orbit121';
import {heroSkin} from './hero-skins.js?v=orbit121';
export function syncShieldArtPose(hero,skin,animation){
 skin=heroSkin(skin,hero.id);
 hero.skin=skin;
 if(hero.id!==2||!['native85','imagegen88','imagegen90'].includes(skin)){delete hero.shieldArtPose;return;}
 const pose=skin==='native85'?native85ShieldPose:imagegen88ShieldPose;
 hero.shieldArtPose=pose(hero,animation.pose,animation.frame);
 if(skin==='imagegen90'){
  // The corrected lower row stores copies of the ascending row in atlas order.
  if(animation.pose==='shield-lower'){
   const cell=hero.shieldArtPose.cell;
   hero.shieldArtPose={...pose(hero,'shield-raise',cell-45),cell};
  }else if(hero.shieldUp&&['land','hurt'].includes(animation.pose)){
   const cell=animation.pose==='hurt'?63:60+Math.min(2,animation.frame);
   hero.shieldArtPose={...pose(hero,'overhead',0),cell};
  }
 }
}
