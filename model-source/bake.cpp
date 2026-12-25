// Offline accessibility bake for the hand-carved meshes. No runtime dependency.
// g++ -O3 -fopenmp bake.cpp -o bake
#include <vector>
#include <array>
#include <algorithm>
#include <cstdint>
#include <cstdio>
#include <cmath>
using namespace std;
struct V{float x,y,z; float dot(V a)const{return x*a.x+y*a.y+z*a.z;}};
int main(){
 int n,m; if(fread(&n,4,1,stdin)!=1||fread(&m,4,1,stdin)!=1)return 1;
 vector<V> p(n),nor(n);vector<unsigned> ids(m);
 fread(p.data(),12,n,stdin);fread(nor.data(),12,n,stdin);fread(ids.data(),4,m,stdin);
 constexpr int R=592,N=112;constexpr float sc=R/1.55f;
 vector<float> occ(n),total(n);
 #pragma omp parallel num_threads(6)
 {
 vector<float> depth(R*R),sum(n),w(n);vector<V> pt(n);
 #pragma omp for
 for(int k=0;k<N;k++){
  const double a=k*2.3999632;
  const float y=1.f-(2.f*k+1)/N,f=sqrtf(1-y*y),c=cos(a),s=sin(a);
  const V eye{c*f,y,s*f},u{s,0,-c},v{-c*y,f,-s*y};
  fill(depth.begin(),depth.end(),-5);
  for(int i=0;i<n;i++){V b=p[i];b.y-=.61;pt[i]={u.dot(b)*sc+R/2,v.dot(b)*sc+R/2,eye.dot(b)};}
  for(int j=0;j<m;j+=3){
    V a=pt[ids[j]],b=pt[ids[j+1]],c=pt[ids[j+2]];
    int x0=ceilf(min({a.x,b.x,c.x})),x1=max({a.x,b.x,c.x}),y0=ceilf(min({a.y,b.y,c.y})),y1=max({a.y,b.y,c.y});
    if(x0>x1||y0>y1)continue;
    if(x0<0||x1>=R||y0<0||y1>=R)continue;
    float ux=b.x-a.x,uy=b.y-a.y,vx=c.x-a.x,vy=c.y-a.y;
    float det=ux*vy-vx*uy;if(fabs(det)<1e-6)continue;
    ux/=det;uy/=det;vx/=det;vy/=det;
    for(int yy=y0;yy<=y1;yy++){
     float X=(x0-a.x)*vy-(yy-a.y)*vx,Y=(yy-a.y)*ux-(x0-a.x)*uy;
     for(int xx=x0;xx<=x1;xx++,X+=vy,Y-=uy)if(X>=0&&Y>=0&&X+Y<=1){
      float &z=depth[yy*R+xx];z=max(z,a.z+X*(b.z-a.z)+Y*(c.z-a.z));
     }
    }
  }
  for(int i=0;i<n;i++){
   auto t=pt[i];float weight=max(.0f,nor[i].dot(eye));
   float d=depth[int(t.y+.5f)*R+int(t.x+.5f)]-t.z;
   if(d>.002f/max(.25f,weight))sum[i]+=weight;
   w[i]+=weight;
  }
 }
 #pragma omp critical
 for(int i=0;i<n;i++){occ[i]+=sum[i];total[i]+=w[i];}
 }
 for(int i=0;i<n;i++)occ[i]=min(1.f,occ[i]/max(.1f,total[i]));
 for(int pass=0;pass<2;pass++){
   vector<float> count(n),sum(n);
   for(int j=0;j<m;j++){
    int a=ids[j],b=ids[j-j%3+(j+1)%3];
    float g=max(0.f,nor[a].dot(nor[b]));
    sum[a]+=occ[b]*g;count[a]+=g;
   }
   for(int i=0;i<n;i++)occ[i]=occ[i]*.6f+.4f*(sum[i]+occ[i])/(count[i]+1);
 }
 vector<uint8_t> data(n);
 for(int i=0;i<n;i++)data[i]=roundf(255*occ[i]);
 fwrite(data.data(),1,n,stdout);
}
