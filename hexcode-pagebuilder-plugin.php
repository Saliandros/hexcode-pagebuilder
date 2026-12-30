<?php

/**
 * Plugin Name: Hexcode Page Builder
 * Description: En selvstændig visuel sideeditor til WordPress.
 */

// ABSPATH er defineret, når WordPress har indlæst filen. Direkte adgang stopper ved exit.
if (! defined('ABSPATH')) {
    exit;
}

require_once __DIR__ . '/includes/section-layout.php';

// Klik på “Rediger med Hexcode” → WordPress læser action=hexcode_edit og åbner editoren for den valgte side.
add_action('admin_post_hexcode_edit', 'hexcode_render_editor');

function hexcode_render_editor()
{
    // Åbn editoren via et link → post_id i adressen afgør, hvilken side der skal hentes.
    $post_id = filter_input(INPUT_GET, 'post_id', FILTER_VALIDATE_INT);
    // Slå kun siden op i WordPress, hvis ID'et er positivt.
    $page = $post_id > 0 ? get_post($post_id) : null;

    // Giv HTTP 404, hvis ID'et ikke peger på en aktiv WordPress-side.
    if (! $page || 'page' !== $page->post_type || 'trash' === $page->post_status) {
        wp_die('Siden findes ikke.', '', array('response' => 404));
    }

    // Kontrollér brugerens redigeringsret til netop dette ID, også ved direkte adgang til URL'en.
    if (! current_user_can('edit_post', $page->ID)) {
        wp_die('Du har ikke adgang til at redigere denne side.', '', array('response' => 403));
    }

    // Hent previewadressen for den side, brugeren må redigere.
    $preview_url = get_preview_post_link($page, array('hexcode_preview' => '1'));
    // Hent Hexcodes layout for den side, der redigeres.
    $saved_sections = get_post_meta($page->ID, '_hexcode_sections', true);
    $saved_sections = is_array($saved_sections) ? array_values($saved_sections) : array();
    // URL og alt-tekst hentes fra mediebiblioteket, når editoren åbnes.
    foreach ($saved_sections as $index => $element) {
        if ('image' === ($element['type'] ?? null) && ! empty($element['attachmentId'])) {
            $attachment_id = $element['attachmentId'];
            $saved_sections[$index]['previewUrl'] = wp_get_attachment_image_url($attachment_id, 'large');
            $saved_sections[$index]['mediaAlt'] = get_post_meta($attachment_id, '_wp_attachment_image_alt', true);
        }
    }

    // Start editoren efter et nyt build → Vite kan have ændret filnavnene.
    // Manifestet fortæller PHP, hvilke JavaScript- og CSS-filer browseren skal hente.
    $manifest_path = plugin_dir_path(__FILE__) . 'dist/.vite/manifest.json';
    $manifest = is_readable($manifest_path)
        ? json_decode(file_get_contents($manifest_path), true)
        : null;
    $editor_assets = $manifest['index.html'] ?? array();

    if (empty($editor_assets['file'])) {
        wp_die('Hexcodes editor-build mangler. Byg editoren, og kopiér dist-mappen til pluginet.');
    }

    // Browseren skal have en URL til filerne i pluginets dist-mappe.
    $build_url = plugin_dir_url(__FILE__) . 'dist/';
    $can_upload = current_user_can('upload_files');
    if ($can_upload) {
        wp_enqueue_media(array('post' => $page->ID));
    }
?>
    <!doctype html>
    <html <?php language_attributes(); ?>>

    <head>
        <meta charset="<?php bloginfo('charset'); ?>">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <!-- Denne title sætter navnet i browserfanen. esc_html() gør sidetitlen sikker som HTML-tekst. -->
        <title><?php echo esc_html($page->post_title); ?> – Hexcode</title>
        <?php foreach ($editor_assets['css'] ?? array() as $css_file) : ?>
            <link rel="stylesheet" data-hexcode-editor-css href="<?php echo esc_url($build_url . $css_file); ?>">
        <?php endforeach; ?>
        <script type="module" src="<?php echo esc_url($build_url . $editor_assets['file']); ?>"></script>
        <?php if ($can_upload) {
            wp_print_styles(array('media-views'));
        } ?>
    </head>

    <body>
        <!-- React finder monteringspunktet via id. data-post-id og data-page-title gør sidens værdier tilgængelige i JavaScript. -->
        <div
            id="hexcode-editor"
            data-can-upload="<?php echo $can_upload ? '1' : '0'; ?>"
            data-post-id="<?php echo esc_attr($page->ID); ?>"
            data-save-url="<?php echo esc_url(admin_url('admin-ajax.php')); ?>"
            data-save-nonce="<?php echo esc_attr(wp_create_nonce('hexcode_save_layout_' . $page->ID)); ?>"
            data-page-title="<?php echo esc_attr($page->post_title); ?>"
            data-preview-url="<?php echo esc_url($preview_url); ?>"
            data-return-url="<?php echo esc_url(admin_url('edit.php?post_type=page')); ?>"
            data-sections="<?php echo esc_attr(wp_json_encode($saved_sections)); ?>"></div>
        <?php
        // Editorens eget HTML-dokument har ingen almindelig WordPress-footer.
        if ($can_upload) {
            wp_print_media_templates();
            wp_print_scripts();
        }
        ?>
    </body>

    </html>
<?php
    exit;
}

// Åbn oversigten over sider → WordPress sender links og sideoplysninger for hver række.
// Vi tilføjer kun Rediger med Hexcode, hvis brugeren må redigere siden.
add_filter('page_row_actions', 'hexcode_add_page_editor_link', 10, 2);

function hexcode_add_page_editor_link($actions, $post)
{
    // Behold rækkens eksisterende links, hvis siden er i papirkurven, eller brugeren mangler adgang.
    if (
        'page' !== $post->post_type ||
        'trash' === $post->post_status ||
        ! current_user_can('edit_post', $post->ID)
    ) {
        return $actions;
    }

    // Byg editorens URL. action vælger hooken, og post_id fortæller, hvilken side der skal åbnes.
    $url = add_query_arg(
        array(
            'action'  => 'hexcode_edit',
            'post_id' => $post->ID,
        ),
        admin_url('admin-post.php')
    );

    // Sæt det nye link ind i rækkens handlingsliste. esc_url() klargør adressen til href.
    $actions['hexcode_edit'] = sprintf(
        '<a href="%s">Rediger med Hexcode</a>',
        esc_url($url)
    );

    return $actions;
}

// Skjul adminbjælken, når WordPress renderer en side til Hexcodes preview.
add_filter('show_admin_bar', 'hexcode_hide_preview_admin_bar');

function hexcode_hide_preview_admin_bar($show_admin_bar)
{
    if ('1' === filter_input(INPUT_GET, 'hexcode_preview')) {
        return false;
    }

    return $show_admin_bar;
}

// Åbn forhåndsvisningen → React viser dine ændringer i feltet hexcode-preview-root.
// Besøg den offentlige side → PHP viser det gemte layout før sidens øvrige indhold.
add_filter('the_content', 'hexcode_render_page_content', 20);

function hexcode_render_page_content($content)
{
    if (! is_singular('page') || ! is_main_query() || ! in_the_loop() || is_feed()) {
        return $content;
    }

    $page_id = get_queried_object_id();

    if (get_the_ID() !== $page_id) {
        return $content;
    }

    if (
        '1' === filter_input(INPUT_GET, 'hexcode_preview') &&
        is_preview() &&
        current_user_can('edit_post', $page_id)
    ) {
        return '<div id="hexcode-preview-root"></div>' . $content;
    }

    if (post_password_required($page_id)) {
        return $content;
    }

    $sections = get_post_meta($page_id, '_hexcode_sections', true);

    return is_array($sections) && $sections
        ? hexcode_render_saved_layout($sections) . $content
        : $content;
}

add_action('wp_enqueue_scripts', 'hexcode_enqueue_saved_layout');

function hexcode_enqueue_saved_layout()
{
    if (is_singular('page') && get_post_meta(get_queried_object_id(), '_hexcode_sections', true)) {
        wp_enqueue_style('hexcode-typography', plugin_dir_url(__FILE__) . 'assets/css/typography.css', array(), '1');
        wp_enqueue_script('hexcode-saved-layout', plugin_dir_url(__FILE__) . 'assets/js/saved-layout.js', array(), '1', true);
    }
}
