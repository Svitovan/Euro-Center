<?php
/* Template Name: Chat-023 */
get_header();
$headline = get_field('header');
?>

<section class="d-flex flex-column align-items-center justify-content-center mt-5" style="min-height: 95vh;">
	<div class="col px-5 text-center">
	 <h2>Thaivivat Insurance PCL</h2>    
	 <img src="https://www.euro-center.com/wp-content/uploads/ecbot.png" style="max-width:99%; max-height:330px;" >
<p>You can click on the chat icon on the bottom right to start the conversation.<br> 

	</div>
        
</section>


<script type="text/javascript" charset="utf-8">
  (function (g, e, n, es, ys) {
    g['_genesysJs'] = e;
    g[e] = g[e] || function () {
      (g[e].q = g[e].q || []).push(arguments)
    };
    g[e].t = 1 * new Date();
    g[e].c = es;
    ys = document.createElement('script'); ys.async = 1; ys.src = n; ys.charset = 'utf-8'; document.head.appendChild(ys);
  })(window, 'Genesys', 'https://apps.mypurecloud.de/genesys-bootstrap/genesys.min.js', {
    environment: 'prod-euc1',
    deploymentId: '518fb465-a41a-4409-af93-83c8c3a64af1'
  });

// Function to open the chat widget
function openChat() {
            if (window.Genesys && window.Genesys('subscribe')) {
                // Wait for the Messenger widget to be ready
                window.Genesys('subscribe', 'Messenger.ready', function () {
                    // Open the Messenger chat widget
                    window.Genesys('command', 'Messenger.open');
                });
            }
        }

        // Automatically open the chat when the page loads
        window.addEventListener('load', function () {
            openChat();
        });
</script>

<?php
get_footer();

