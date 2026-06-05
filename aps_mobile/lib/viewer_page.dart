import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

class ViewerPage extends StatefulWidget {
  final String? urn;

  const ViewerPage({super.key, this.urn});

  @override
  State<ViewerPage> createState() => _ViewerPageState();
}

class _ViewerPageState extends State<ViewerPage> {
  late final WebViewController controller;

  @override
  void initState() {
    super.initState();

    controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setNavigationDelegate(
        NavigationDelegate(
          onProgress: (int progress) {
            // Optional: Show loading progress
          },
          onPageStarted: (String url) {
            // Optional: Handle page start
          },
          onPageFinished: (String url) {
            // Optional: Handle page finish
          },
        ),
      );

    // Load the React viewer URL
    // In production, replace with your actual deployed URL
    String url = 'http://localhost:5173'; // Vite dev server default
    
    // If URN is provided, append it as query parameter
    if (widget.urn != null && widget.urn!.isNotEmpty) {
      url += '?urn=${widget.urn}';
    }
    
    controller.loadRequest(Uri.parse(url));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Autodesk Viewer'),
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
      ),
      body: WebViewWidget(controller: controller),
    );
  }
}
