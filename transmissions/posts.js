      posts.sort((a,b)=>new Date(b.published_at||b.created_at)-new Date(a.published_at||a.created_at));
      if(!isCommunityArchive){
        window.__vhaTransmissionIndex=posts
          .filter(post=>!post.community&&Number.isSafeInteger(Number(post.archive_record_id))&&Number(post.archive_record_id)>0&&post.slug)
          .map(post=>({id:String(post.archive_record_id),slug:String(post.slug)}));
        const params=new URLSearchParams(window.location.search);
        const requestedId=params.get('record');
        const requestedSlug=params.get('post');
        const addressed=requestedId
          ?window.__vhaTransmissionIndex.find(item=>item.id===requestedId)
          :window.__vhaTransmissionIndex.find(item=>item.slug===requestedSlug);
        if(addressed){
          const url=new URL('/landing-page/human-archive/',window.location.origin);
          url.searchParams.set('record',addressed.id);
          window.location.replace(url.href);
          return;
        }
      }
      renderCategories();renderYears();render();
      window.dispatchEvent(new Event('VHA_TRANSMISSIONS_READY'));